import { AppState, ChildId, ChildProfile, SharedTemplatePayload } from '../types';
import { DEFAULT_GACHA_CONFIG, DEFAULT_REWARDS, DEFAULT_TODOS } from './defaults';
import { formatMonthLabel, getMonthKey, getTodayKey } from './date';
import { createId, generateGachaBoard } from './gacha';
import { getCharacterByEmoji } from './characters';

const PROFILE_LIST_KEY = 'todo-gacha-profiles-v3';
const ACTIVE_CHILD_KEY = 'todo-gacha-active-child-v3';

function storageKeyForChild(childId: ChildId): string {
  return `todo-gacha-profile-v3-${childId}`;
}

export function loadProfileIds(): ChildId[] {
  try {
    const raw = window.localStorage.getItem(PROFILE_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveProfileIds(ids: ChildId[]): void {
  try {
    const unique = Array.from(new Set(ids));
    window.localStorage.setItem(PROFILE_LIST_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage errors
  }
}

export function loadActiveChildId(): ChildId | null {
  try {
    const ids = loadProfileIds();
    const saved = window.localStorage.getItem(ACTIVE_CHILD_KEY);
    if (saved && ids.includes(saved)) return saved;
    return ids.length > 0 ? ids[0] : null;
  } catch {
    return null;
  }
}

export function saveActiveChildId(childId: ChildId | null): void {
  try {
    if (childId === null) {
      window.localStorage.removeItem(ACTIVE_CHILD_KEY);
    } else {
      window.localStorage.setItem(ACTIVE_CHILD_KEY, childId);
    }
  } catch {
    // Ignore storage errors
  }
}

export function createNewChildState(
  profile: Omit<ChildProfile, 'id'>,
  parentPin: string,
  template?: SharedTemplatePayload | null,
): AppState {
  const childId = createId('kid');
  const todayKey = getTodayKey();
  const monthKey = getMonthKey();
  const gachaConfig = (template?.gachaConfig ?? DEFAULT_GACHA_CONFIG).map((c) => ({ ...c }));
  const todos = (template?.todos ?? DEFAULT_TODOS).map((t) => ({ ...t }));
  const rewards = (template?.rewards ?? DEFAULT_REWARDS).map((r) => ({ ...r }));

  return {
    version: 3,
    initialized: true,
    parentPin,
    soundEnabled: true,
    profile: {
      id: childId,
      ...profile,
    },
    stars: 0,
    drawTickets: 0,
    lastApprovedDate: null,
    todos,
    today: {
      date: todayKey,
      checkedIds: [],
      approvedAt: null,
      ticketGranted: false,
    },
    gachaConfig,
    gachaBoard: generateGachaBoard(monthKey, gachaConfig),
    rewards,
    logs: [],
  };
}

/**
 * 날짜 변경(매일 할 일 초기화) 및 매월 1일(뽑기판 자동 갱신) 동기화
 */
export function syncStateWithCalendar(state: AppState, now: Date = new Date()): AppState {
  const todayKey = getTodayKey(now);
  const monthKey = getMonthKey(now);

  let next = state;

  if (next.today.date !== todayKey) {
    next = {
      ...next,
      today: {
        date: todayKey,
        checkedIds: [],
        approvedAt: null,
        ticketGranted: false,
      },
    };
  }

  if (next.gachaBoard.month !== monthKey) {
    const newBoard = generateGachaBoard(monthKey, next.gachaConfig);
    next = {
      ...next,
      gachaBoard: newBoard,
      logs: [
        {
          id: createId('log'),
          type: 'reset_board' as const,
          date: todayKey,
          timestamp: now.toISOString(),
          title: `${formatMonthLabel(monthKey)} 새 뽑기판 오픈!`,
          starDelta: 0,
          detail: `${newBoard.totalSlots}칸 뽑기판이 새로 준비되었어요`,
        },
        ...next.logs,
      ].slice(0, 120),
    };
  }

  return next;
}

export function loadChildState(childId: ChildId): AppState | null {
  try {
    const raw = window.localStorage.getItem(storageKeyForChild(childId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) return null;

    const todayKey = getTodayKey();
    const monthKey = getMonthKey();
    const resolvedChar = parsed.profile.characterId
      ? parsed.profile.characterId
      : getCharacterByEmoji(parsed.profile.avatar).id;
    const gachaConfig =
      Array.isArray(parsed.gachaConfig) && parsed.gachaConfig.length === 5
        ? parsed.gachaConfig
        : DEFAULT_GACHA_CONFIG;

    const merged: AppState = {
      version: 3,
      initialized: true,
      parentPin: parsed.parentPin ?? '1234',
      soundEnabled: parsed.soundEnabled ?? true,
      profile: {
        id: childId,
        name: parsed.profile.name || '아이',
        grade: parsed.profile.grade ?? 1,
        avatar: parsed.profile.avatar || '🦖',
        characterId: resolvedChar,
        theme: parsed.profile.theme ?? 'coral',
      },
      stars: parsed.stars ?? 0,
      drawTickets: parsed.drawTickets ?? 0,
      lastApprovedDate: parsed.lastApprovedDate ?? null,
      todos: Array.isArray(parsed.todos) ? parsed.todos : DEFAULT_TODOS,
      today: {
        date: parsed.today?.date ?? todayKey,
        checkedIds: Array.isArray(parsed.today?.checkedIds) ? parsed.today.checkedIds : [],
        approvedAt: parsed.today?.approvedAt ?? null,
        ticketGranted:
          parsed.today?.ticketGranted ?? (parsed.today?.approvedAt ?? null) !== null,
      },
      gachaConfig,
      gachaBoard:
        parsed.gachaBoard &&
        Array.isArray(parsed.gachaBoard.slots) &&
        parsed.gachaBoard.slots.length > 0
          ? parsed.gachaBoard
          : generateGachaBoard(monthKey, gachaConfig),
      rewards: Array.isArray(parsed.rewards) ? parsed.rewards : DEFAULT_REWARDS,
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    };

    return syncStateWithCalendar(merged);
  } catch {
    return null;
  }
}

export function saveChildState(childId: ChildId, state: AppState): void {
  try {
    window.localStorage.setItem(storageKeyForChild(childId), JSON.stringify(state));
    const existing = loadProfileIds();
    if (!existing.includes(childId)) {
      saveProfileIds([...existing, childId]);
    }
  } catch {
    // Ignore storage quota errors safely
  }
}

export function deleteChildProfile(childId: ChildId): ChildId | null {
  try {
    window.localStorage.removeItem(storageKeyForChild(childId));
    const nextIds = loadProfileIds().filter((id) => id !== childId);
    saveProfileIds(nextIds);
    const nextActive = nextIds.length > 0 ? nextIds[0] : null;
    saveActiveChildId(nextActive);
    return nextActive;
  } catch {
    return null;
  }
}

export function listSavedProfiles(): AppState[] {
  return loadProfileIds()
    .map((id) => loadChildState(id))
    .filter((s): s is AppState => s !== null);
}

export function exportFullBackup(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseFullBackup(raw: string, childId: ChildId): AppState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile || !Array.isArray(parsed.todos)) {
      return null;
    }
    const existing = loadChildState(childId);
    const fallback = createNewChildState(
      {
        name: parsed.profile.name || '아이',
        grade: parsed.profile.grade ?? 1,
        avatar: parsed.profile.avatar || '🦖',
        characterId: parsed.profile.characterId ?? getCharacterByEmoji(parsed.profile.avatar).id,
        theme: parsed.profile.theme ?? 'coral',
      },
      parsed.parentPin ?? '1234',
    );
    const base = existing ?? fallback;
    return syncStateWithCalendar({
      ...base,
      ...parsed,
      initialized: true,
      profile: {
        ...base.profile,
        ...parsed.profile,
        id: childId,
      },
    });
  } catch {
    return null;
  }
}

function toBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(encoded: string): string {
  const standard = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = standard + '='.repeat((4 - (standard.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeSharedTemplate(state: AppState): string {
  const payload: SharedTemplatePayload = {
    kind: 'todo-gacha-template-v1',
    todos: state.todos,
    rewards: state.rewards,
    gachaConfig: state.gachaConfig,
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeSharedTemplate(code: string): SharedTemplatePayload | null {
  try {
    const trimmed = code.trim();
    const json = trimmed.startsWith('{') ? trimmed : fromBase64Url(trimmed);
    const parsed = JSON.parse(json) as Partial<SharedTemplatePayload>;
    if (
      parsed.kind !== 'todo-gacha-template-v1' ||
      !Array.isArray(parsed.todos) ||
      !Array.isArray(parsed.rewards) ||
      !Array.isArray(parsed.gachaConfig)
    ) {
      return null;
    }
    return parsed as SharedTemplatePayload;
  } catch {
    return null;
  }
}

export function getPresetFromUrl(): SharedTemplatePayload | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const preset = params.get('preset');
    if (!preset) return null;
    return decodeSharedTemplate(preset);
  } catch {
    return null;
  }
}

export function clearPresetFromUrl(): void {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('preset')) {
      url.searchParams.delete('preset');
      window.history.replaceState({}, '', url.toString());
    }
  } catch {
    // Ignore history API errors
  }
}

export function buildShareLink(state: AppState, includeTemplate: boolean): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  if (includeTemplate) {
    url.searchParams.set('preset', encodeSharedTemplate(state));
  }
  return url.toString();
}
