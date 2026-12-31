import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Edit3,
  Link2,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  Star,
  Ticket,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AppState,
  ChildId,
  GachaTierConfig,
  RewardEffect,
  RewardItem,
  ThemeId,
  TodoItem,
  TodoSchedule,
} from '../types';
import {
  DEFAULT_GACHA_CONFIG,
  REWARD_EMOJIS,
  THEMES,
  TODO_EMOJIS,
} from '../lib/defaults';
import { CHARACTERS } from '../lib/characters';
import { createId, generateGachaBoard } from '../lib/gacha';
import {
  buildShareLink,
  decodeSharedTemplate,
  encodeSharedTemplate,
  exportFullBackup,
  listSavedProfiles,
  parseFullBackup,
} from '../lib/storage';
import { formatShortDate, getMonthKey, getTodayKey } from '../lib/date';

interface ParentSettingsModalProps {
  open: boolean;
  state: AppState;
  onUpdateState: (updater: (prev: AppState) => AppState) => void;
  onRefundRedeem: (logId: string) => { ok: boolean; message: string; refundedStars?: number };
  onSwitchChild: (childId: ChildId) => void;
  onAddNewChild: () => void;
  onDeleteCurrentChild: () => void;
  onClose: () => void;
}

type SettingsTab = 'todos' | 'rewards' | 'gacha' | 'system';

export const ParentSettingsModal: React.FC<ParentSettingsModalProps> = ({
  open,
  state,
  onUpdateState,
  onRefundRedeem,
  onSwitchChild,
  onAddNewChild,
  onDeleteCurrentChild,
  onClose,
}) => {
  const [tab, setTab] = useState<SettingsTab>('rewards');
  const [toast, setToast] = useState<string | null>(null);

  // Todo form
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [todoTitle, setTodoTitle] = useState('');
  const [todoEmoji, setTodoEmoji] = useState('✨');
  const [todoSchedule, setTodoSchedule] = useState<TodoSchedule>('daily');

  // Reward form
  const [editingRewardId, setEditingRewardId] = useState<string | null>(null);
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardEmoji, setRewardEmoji] = useState('🎁');
  const [rewardCost, setRewardCost] = useState(10);
  const [rewardDesc, setRewardDesc] = useState('');
  const [rewardEffect, setRewardEffect] = useState<RewardEffect>('none');

  // Gacha draft
  const [gachaDraft, setGachaDraft] = useState<GachaTierConfig[]>(state.gachaConfig);

  useEffect(() => {
    if (open) {
      setGachaDraft(state.gachaConfig);
    }
  }, [open, state.gachaConfig]);

  // Manual adjust
  const [manualStars, setManualStars] = useState(1);
  const [manualReason, setManualReason] = useState('');

  // Pin change
  const [newPin, setNewPin] = useState('');

  // Template & Backup textboxes
  const [templateInput, setTemplateInput] = useState('');
  const [backupInput, setBackupInput] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const gachaSummary = useMemo(() => {
    const totalSlots = gachaDraft.reduce((acc, t) => acc + Math.max(0, t.count), 0);
    const bonusSlots = gachaDraft
      .filter((t) => t.bonusDraw)
      .reduce((acc, t) => acc + Math.max(0, t.count), 0);
    const netSlots = Math.max(1, totalSlots - bonusSlots);
    const totalStars = gachaDraft.reduce(
      (acc, t) => acc + Math.max(0, t.count) * Math.max(0, t.stars),
      0,
    );
    const avgStarsPerNetDraw = (totalStars / netSlots).toFixed(1);
    return { totalSlots, bonusSlots, netSlots, totalStars, avgStarsPerNetDraw };
  }, [gachaDraft]);

  if (!open) return null;

  const savedProfiles = listSavedProfiles();

  // --- Todo Handlers ---
  const resetTodoForm = () => {
    setEditingTodoId(null);
    setTodoTitle('');
    setTodoEmoji('✨');
    setTodoSchedule('daily');
  };

  const startEditTodo = (t: TodoItem) => {
    setEditingTodoId(t.id);
    setTodoTitle(t.title);
    setTodoEmoji(t.emoji);
    setTodoSchedule(t.schedule);
  };

  const saveTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const title = todoTitle.trim();
    if (!title) return;

    onUpdateState((prev) => {
      if (editingTodoId) {
        return {
          ...prev,
          todos: prev.todos.map((t) =>
            t.id === editingTodoId
              ? { ...t, title, emoji: todoEmoji, schedule: todoSchedule }
              : t,
          ),
        };
      }
      return {
        ...prev,
        todos: [
          ...prev.todos,
          {
            id: createId('todo'),
            title,
            emoji: todoEmoji,
            schedule: todoSchedule,
            active: true,
          },
        ],
      };
    });

    showToast(editingTodoId ? '할 일을 수정했어요!' : '새 할 일을 추가했어요!');
    resetTodoForm();
  };

  const deleteTodo = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      todos: prev.todos.filter((t) => t.id !== id),
      today: {
        ...prev.today,
        checkedIds: prev.today.checkedIds.filter((cid) => cid !== id),
      },
    }));
    if (editingTodoId === id) resetTodoForm();
    showToast('할 일을 삭제했어요');
  };

  const moveTodo = (index: number, dir: -1 | 1) => {
    onUpdateState((prev) => {
      const nextIndex = index + dir;
      if (nextIndex < 0 || nextIndex >= prev.todos.length) return prev;
      const copy = [...prev.todos];
      [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
      return { ...prev, todos: copy };
    });
  };

  // --- Reward Handlers ---
  const resetRewardForm = () => {
    setEditingRewardId(null);
    setRewardTitle('');
    setRewardEmoji('🎁');
    setRewardCost(10);
    setRewardDesc('');
    setRewardEffect('none');
  };

  const startEditReward = (r: RewardItem) => {
    setEditingRewardId(r.id);
    setRewardTitle(r.title);
    setRewardEmoji(r.emoji);
    setRewardCost(r.cost);
    setRewardDesc(r.description);
    setRewardEffect(r.effect);
  };

  const saveReward = (e: React.FormEvent) => {
    e.preventDefault();
    const title = rewardTitle.trim();
    const cost = Math.max(1, Math.floor(Number(rewardCost) || 1));
    if (!title) return;

    onUpdateState((prev) => {
      if (editingRewardId) {
        return {
          ...prev,
          rewards: prev.rewards.map((r) =>
            r.id === editingRewardId
              ? {
                  ...r,
                  title,
                  emoji: rewardEmoji,
                  cost,
                  description: rewardDesc.trim(),
                  effect: rewardEffect,
                }
              : r,
          ),
        };
      }
      return {
        ...prev,
        rewards: [
          ...prev.rewards,
          {
            id: createId('reward'),
            title,
            emoji: rewardEmoji,
            cost,
            description: rewardDesc.trim(),
            effect: rewardEffect,
            active: true,
          },
        ],
      };
    });

    showToast(editingRewardId ? '상품을 수정했어요!' : '새 상품을 등록했어요!');
    resetRewardForm();
  };

  const deleteReward = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      rewards: prev.rewards.filter((r) => r.id !== id),
    }));
    if (editingRewardId === id) resetRewardForm();
    showToast('상품을 삭제했어요');
  };

  // --- Gacha Handlers ---
  const updateTier = (
    rank: number,
    patch: Partial<Pick<GachaTierConfig, 'count' | 'stars' | 'bonusDraw'>>,
  ) => {
    setGachaDraft((prev) =>
      prev.map((t) => (t.rank === rank ? { ...t, ...patch } : t)),
    );
  };

  const saveGachaConfigOnly = () => {
    if (gachaSummary.totalSlots <= 0) {
      showToast('총 칸 수는 1칸 이상이어야 해요!');
      return;
    }
    onUpdateState((prev) => ({
      ...prev,
      gachaConfig: gachaDraft,
    }));
    showToast('뽑기판 설정을 저장했어요! (다음 달 1일부터 적용)');
  };

  const regenerateBoardNow = () => {
    if (gachaSummary.totalSlots <= 0) {
      showToast('총 칸 수는 1칸 이상이어야 해요!');
      return;
    }
    if (
      !window.confirm(
        `현재 뽑기판을 초기화하고 설정한 ${gachaSummary.totalSlots}칸 새 뽑기판을 지금 바로 만들까요? (모아둔 별은 그대로 유지됩니다)`,
      )
    ) {
      return;
    }
    const now = new Date();
    const monthKey = getMonthKey(now);
    const todayKey = getTodayKey(now);
    onUpdateState((prev) => {
      const board = generateGachaBoard(monthKey, gachaDraft);
      return {
        ...prev,
        gachaConfig: gachaDraft,
        gachaBoard: board,
        logs: [
          {
            id: createId('log'),
            type: 'reset_board' as const,
            date: todayKey,
            timestamp: now.toISOString(),
            title: '부모님이 새 뽑기판을 열었어요',
            starDelta: 0,
            detail: `${board.totalSlots}칸 새 뽑기판`,
          },
          ...prev.logs,
        ].slice(0, 120),
      };
    });
    showToast('새 뽑기판을 바로 만들었어요!');
  };

  // --- System Handlers ---
  const adjustStars = (sign: 1 | -1) => {
    const amount = Math.max(1, Math.floor(Number(manualStars) || 1));
    const delta = sign * amount;
    const reason = manualReason.trim() || (sign > 0 ? '부모님 보너스 별 지급' : '부모님 별 차감');
    const now = new Date();
    onUpdateState((prev) => ({
      ...prev,
      stars: Math.max(0, prev.stars + delta),
      logs: [
        {
          id: createId('log'),
          type: 'manual' as const,
          date: getTodayKey(now),
          timestamp: now.toISOString(),
          title: reason,
          starDelta: delta,
        },
        ...prev.logs,
      ].slice(0, 120),
    }));
    setManualReason('');
    showToast(sign > 0 ? `별 ${amount}개를 지급했어요!` : `별 ${amount}개를 차감했어요`);
  };

  const adjustTickets = (delta: number) => {
    onUpdateState((prev) => ({
      ...prev,
      drawTickets: Math.max(0, prev.drawTickets + delta),
    }));
    showToast(delta > 0 ? '뽑기권 1장을 지급했어요!' : '뽑기권 1장을 차감했어요');
  };

  const resetTodayApproval = () => {
    if (!window.confirm('오늘의 부모님 확인 완료 상태를 초기화하고 다시 확인받을 수 있게 할까요?')) {
      return;
    }
    onUpdateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        approvedAt: null,
        ticketGranted: false,
      },
    }));
    showToast('오늘 확인 상태를 초기화했어요');
  };

  const copyTextWithFallback = async (text: string, successMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      window.prompt('아래 내용을 복사해 주세요:', text);
    }
  };

  const handleCopyShareLink = (includeTemplate: boolean) => {
    const link = buildShareLink(state, includeTemplate);
    copyTextWithFallback(
      link,
      includeTemplate
        ? '할 일·상품·뽑기판이 담긴 공유 링크를 복사했어요!'
        : '앱 공유 링크를 복사했어요!',
    );
  };

  const handleCopyTemplate = () => {
    const code = encodeSharedTemplate(state);
    copyTextWithFallback(code, '설정 코드를 복사했어요!');
  };

  const handleApplyTemplate = () => {
    const parsed = decodeSharedTemplate(templateInput);
    if (!parsed) {
      showToast('코드가 올바르지 않아요. 다시 확인해 주세요.');
      return;
    }
    if (
      !window.confirm(
        '이 아이의 할 일 목록, 상품 목록, 뽑기판 규칙을 붙여넣은 설정으로 덮어쓸까요? (모아둔 별과 현재 뽑기판 기록은 유지됩니다)',
      )
    ) {
      return;
    }
    onUpdateState((prev) => ({
      ...prev,
      todos: parsed.todos,
      rewards: parsed.rewards,
      gachaConfig: parsed.gachaConfig,
    }));
    setGachaDraft(parsed.gachaConfig);
    setTemplateInput('');
    showToast('할 일·상품·뽑기판 규칙을 적용했어요!');
  };

  const handleCopyBackup = async () => {
    const raw = exportFullBackup(state);
    try {
      await navigator.clipboard.writeText(raw);
      showToast('전체 백업 데이터를 클립보드에 복사했어요!');
    } catch {
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `todo-gacha-${state.profile.name}-${getTodayKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('백업 파일을 다운로드했어요!');
    }
  };

  const handleRestoreBackup = () => {
    const parsed = parseFullBackup(backupInput, state.profile.id);
    if (!parsed) {
      showToast('백업 JSON 형식이 올바르지 않아요.');
      return;
    }
    if (!window.confirm('이 백업 데이터로 현재 아이의 데이터를 모두 복원할까요?')) {
      return;
    }
    onUpdateState(() => parsed);
    setGachaDraft(parsed.gachaConfig);
    setBackupInput('');
    showToast('백업 데이터를 복원했어요!');
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      showToast('비밀번호는 숫자 4자리로 입력해 주세요.');
      return;
    }
    onUpdateState((prev) => ({ ...prev, parentPin: newPin }));
    setNewPin('');
    showToast('부모님 비밀번호를 변경했어요!');
  };

  const handleDeleteProfile = () => {
    if (
      !window.confirm(
        `「${state.profile.name}」 프로필과 모든 별·뽑기판 기록을 이 기기에서 삭제할까요?`,
      )
    ) {
      return;
    }
    onClose();
    onDeleteCurrentChild();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#FFFBF2]">
      {/* 헤더 */}
      <header className="px-4 py-3.5 bg-white border-b-2 border-[#EFE5D3] flex items-center justify-between shrink-0">
        <div>
          <h2 className="font-display text-xl text-[#2B2620]">부모님 설정</h2>
          <p className="text-[11px] text-[#847767]">
            {state.profile.avatar} {state.profile.name} (초{state.profile.grade}) · 보유 별 ⭐{state.stars}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-2 rounded-2xl bg-[#F5EDE0] text-sm font-bold text-[#4A4136] flex items-center gap-1"
        >
          <X className="w-4 h-4" />
          닫기
        </button>
      </header>

      {/* 서브 탭 */}
      <nav className="px-3 pt-3 pb-2 bg-[#FFFBF2] border-b border-[#EFE5D3] shrink-0">
        <div className="max-w-lg mx-auto grid grid-cols-4 gap-1.5">
          {(
            [
              { id: 'rewards', label: '상품 관리' },
              { id: 'todos', label: '할 일' },
              { id: 'gacha', label: '뽑기판' },
              { id: 'system', label: '별 · 관리' },
            ] as Array<{ id: SettingsTab; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                if (item.id === 'gacha') setGachaDraft(state.gachaConfig);
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                tab === item.id
                  ? 'bg-[#2B2620] text-white shadow-sm'
                  : 'bg-white text-[#6F6354] border border-[#E9DEC9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 토스트 알림 */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-2xl bg-[#2B2620] text-white text-xs font-bold shadow-xl flex items-center gap-1.5 animate-pop-in">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* 콘텐츠 영역 */}
      <main className="flex-1 overflow-y-auto px-4 py-4">
        <div className="max-w-lg mx-auto space-y-4 pb-10">
          {/* ===== 1. 상품 관리 탭 ===== */}
          {tab === 'rewards' && (
            <>
              <form onSubmit={saveReward} className="tactile-card rounded-3xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg text-[#2B2620]">
                    {editingRewardId ? '상품 수정하기' : '새 상품 등록'}
                  </h3>
                  {editingRewardId && (
                    <button
                      type="button"
                      onClick={resetRewardForm}
                      className="text-xs font-bold text-[#8A7D6D]"
                    >
                      취소
                    </button>
                  )}
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {REWARD_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setRewardEmoji(em)}
                      className={`w-10 h-10 rounded-xl text-xl shrink-0 border-2 ${
                        rewardEmoji === em
                          ? 'bg-amber-100 border-amber-400'
                          : 'bg-[#FFFDF8] border-[#EFE5D3]'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                      상품 이름
                    </label>
                    <input
                      type="text"
                      value={rewardTitle}
                      onChange={(e) => setRewardTitle(e.target.value)}
                      placeholder="예: 편의점 간식 1개"
                      className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2 text-sm font-semibold outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                      필요 별 (⭐)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={rewardCost}
                      onChange={(e) => setRewardCost(Number(e.target.value))}
                      className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2 text-sm font-bold text-center outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                    설명 (선택)
                  </label>
                  <input
                    type="text"
                    value={rewardDesc}
                    onChange={(e) => setRewardDesc(e.target.value)}
                    placeholder="예: 원하는 아이스크림이나 과자 고르기"
                    className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2 text-xs font-medium outline-none focus:border-amber-400"
                  />
                </div>

                <label className="flex items-center gap-2.5 rounded-2xl bg-purple-50 border border-purple-200 px-3 py-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rewardEffect === 'extra_draw'}
                    onChange={(e) => setRewardEffect(e.target.checked ? 'extra_draw' : 'none')}
                    className="w-4 h-4 accent-purple-600"
                  />
                  <span className="text-xs font-bold text-purple-900">
                    🎟️ 교환 시 뽑기판 「한 번 더 뽑기권 +1장」 자동 지급
                  </span>
                </label>

                <button
                  type="submit"
                  className="tactile-btn w-full rounded-2xl py-2.5 bg-[#2B2620] text-white text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {editingRewardId ? '상품 수정 저장' : '상품 추가하기'}
                </button>
              </form>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#7A6E5F] px-1">
                  {state.profile.name}의 등록 상품 ({state.rewards.length}개)
                </h4>
                {state.rewards.map((r) => (
                  <div
                    key={r.id}
                    className="tactile-card rounded-2xl p-3 flex items-center gap-3"
                  >
                    <span className="text-2xl">{r.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-bold text-[#2B2620]">{r.title}</span>
                        <span className="text-xs font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                          ⭐ {r.cost}
                        </span>
                        {r.effect === 'extra_draw' && (
                          <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded-full">
                            +뽑기권
                          </span>
                        )}
                      </div>
                      {r.description && (
                        <p className="text-[11px] text-[#847767] truncate mt-0.5">{r.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => startEditReward(r)}
                      className="p-2 rounded-xl bg-[#F5EDE0] text-[#5C5347]"
                      aria-label="수정"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReward(r.id)}
                      className="p-2 rounded-xl bg-red-50 text-red-600"
                      aria-label="삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ===== 2. 할 일 관리 탭 ===== */}
          {tab === 'todos' && (
            <>
              <form onSubmit={saveTodo} className="tactile-card rounded-3xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg text-[#2B2620]">
                    {editingTodoId ? '할 일 수정하기' : '새 할 일 추가'}
                  </h3>
                  {editingTodoId && (
                    <button
                      type="button"
                      onClick={resetTodoForm}
                      className="text-xs font-bold text-[#8A7D6D]"
                    >
                      취소
                    </button>
                  )}
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {TODO_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setTodoEmoji(em)}
                      className={`w-10 h-10 rounded-xl text-xl shrink-0 border-2 ${
                        todoEmoji === em
                          ? 'bg-amber-100 border-amber-400'
                          : 'bg-[#FFFDF8] border-[#EFE5D3]'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                      할 일 내용
                    </label>
                    <input
                      type="text"
                      value={todoTitle}
                      onChange={(e) => setTodoTitle(e.target.value)}
                      placeholder="예: 홈런 하기, 신발 정리"
                      className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2 text-sm font-semibold outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                      반복
                    </label>
                    <select
                      value={todoSchedule}
                      onChange={(e) => setTodoSchedule(e.target.value as TodoSchedule)}
                      className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-2.5 py-2 text-sm font-semibold outline-none"
                    >
                      <option value="daily">매일</option>
                      <option value="weekdays">평일만</option>
                      <option value="weekends">주말만</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="tactile-btn w-full rounded-2xl py-2.5 bg-[#2B2620] text-white text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {editingTodoId ? '할 일 수정 저장' : '할 일 추가하기'}
                </button>
              </form>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#7A6E5F] px-1">
                  {state.profile.name}의 할 일 ({state.todos.length}개 · 5~10개 추천)
                </h4>
                {state.todos.map((t, idx) => (
                  <div
                    key={t.id}
                    className="tactile-card rounded-2xl p-3 flex items-center gap-2.5"
                  >
                    <span className="text-2xl">{t.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#2B2620] truncate">{t.title}</p>
                      <span className="text-[11px] font-semibold text-[#8A7D6D]">
                        {t.schedule === 'daily'
                          ? '매일'
                          : t.schedule === 'weekdays'
                            ? '평일 (월~금)'
                            : '주말 (토·일)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveTodo(idx, -1)}
                        className="p-1.5 rounded-lg bg-[#F5EDE0] text-[#5C5347] disabled:opacity-30"
                        aria-label="위로"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === state.todos.length - 1}
                        onClick={() => moveTodo(idx, 1)}
                        className="p-1.5 rounded-lg bg-[#F5EDE0] text-[#5C5347] disabled:opacity-30"
                        aria-label="아래로"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditTodo(t)}
                        className="p-1.5 rounded-lg bg-[#F5EDE0] text-[#5C5347]"
                        aria-label="수정"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTodo(t.id)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-600"
                        aria-label="삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ===== 3. 뽑기판 설정 탭 ===== */}
          {tab === 'gacha' && (
            <div className="tactile-card rounded-3xl p-4 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg text-[#2B2620]">뽑기판 등수 &amp; 비율 설정</h3>
                  <p className="text-xs text-[#7D7061]">
                    기본 50칸 구성: 4등은 별 + 한 번 더 뽑기가 포함되어 있어요!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGachaDraft(DEFAULT_GACHA_CONFIG)}
                  className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-[#F5EDE0] text-[#605548] shrink-0"
                >
                  기본 50칸
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-[#FFF8EB] border border-[#F0E1C6] p-2.5">
                  <p className="text-[11px] font-bold text-[#8A7657]">총 칸 수</p>
                  <p className="font-display text-xl text-[#2B2620]">{gachaSummary.totalSlots}칸</p>
                </div>
                <div className="rounded-2xl bg-purple-50 border border-purple-200 p-2.5">
                  <p className="text-[11px] font-bold text-purple-700">재뽑기 제외</p>
                  <p className="font-display text-xl text-purple-900">{gachaSummary.netSlots}회분</p>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-2.5">
                  <p className="text-[11px] font-bold text-amber-800">1회 기대 별</p>
                  <p className="font-display text-xl text-amber-900">
                    ⭐{gachaSummary.avgStarsPerNetDraw}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {gachaDraft.map((tier) => {
                  const ratio =
                    gachaSummary.totalSlots > 0
                      ? Math.round((tier.count / gachaSummary.totalSlots) * 100)
                      : 0;
                  return (
                    <div
                      key={tier.rank}
                      className="rounded-2xl bg-[#FFFDF8] border border-[#EFE5D3] p-3 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="w-16">
                        <span className="font-display text-base text-[#2B2620]">{tier.label}</span>
                        <span className="block text-[10px] font-bold text-[#8E8170]">{ratio}%</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-bold text-[#7A6E5F]">
                          개수
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={tier.count}
                            onChange={(e) =>
                              updateTier(tier.rank, { count: Math.max(0, Number(e.target.value)) })
                            }
                            className="ml-1 w-14 rounded-lg border border-[#E5D7C1] bg-white px-2 py-1 text-center text-sm font-bold"
                          />
                        </label>
                        <label className="text-[11px] font-bold text-[#7A6E5F]">
                          ⭐별
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={tier.stars}
                            onChange={(e) =>
                              updateTier(tier.rank, { stars: Math.max(0, Number(e.target.value)) })
                            }
                            className="ml-1 w-14 rounded-lg border border-[#E5D7C1] bg-white px-2 py-1 text-center text-sm font-bold"
                          />
                        </label>
                      </div>

                      <label className="flex items-center gap-1.5 text-xs font-bold text-purple-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={tier.bonusDraw}
                          onChange={(e) =>
                            updateTier(tier.rank, { bonusDraw: e.target.checked })
                          }
                          className="w-4 h-4 accent-purple-600"
                        />
                        한번 더!
                      </label>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={saveGachaConfigOnly}
                  className="tactile-btn w-full rounded-2xl py-3 bg-[#2B2620] text-white text-sm font-bold"
                >
                  설정 저장 (다음 달 1일부터 자동 적용)
                </button>
                <button
                  type="button"
                  onClick={regenerateBoardNow}
                  className="tactile-btn w-full rounded-2xl py-3 bg-amber-100 border-2 border-amber-300 text-amber-900 text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" />이 설정으로 지금 새 뽑기판 만들기
                </button>
              </div>
            </div>
          )}

          {/* ===== 4. 공유 · 관리 탭 ===== */}
          {tab === 'system' && (
            <>
              {/* 다른 가족 / 다른 폰에 공유하기 */}
              <div className="tactile-card rounded-3xl p-4 space-y-3 bg-[#FDFBFF] border-purple-200">
                <div className="flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-purple-700" />
                  <h3 className="font-display text-lg text-[#2B2620]">
                    다른 폰 · 다른 가족에게 공유하기
                  </h3>
                </div>
                <p className="text-xs text-[#6F6354] leading-relaxed">
                  모든 데이터는 접속한 사람의 휴대폰에만 저장되므로, 링크만 보내면 누구나 자기 아이 이름으로 완전히 독립된 뽑기판을 쓸 수 있어요!
                </p>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleCopyShareLink(true)}
                    className="tactile-btn w-full rounded-xl py-2.5 bg-purple-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Link2 className="w-4 h-4" />
                    내 할 일·상품·뽑기판 포함 링크 복사 (둘째 폰 · 지인 추천)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyShareLink(false)}
                    className="tactile-btn w-full rounded-xl py-2.5 bg-white border-2 border-purple-200 text-purple-900 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    기본 앱 주소만 복사 (처음부터 직접 세팅)
                  </button>
                </div>
              </div>

              {/* 이 기기의 아이 전환 / 추가 */}
              <div className="tactile-card rounded-3xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#5C5245]" />
                    <h3 className="font-display text-lg text-[#2B2620]">이 기기의 아이 프로필</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onAddNewChild();
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-[#2B2620] text-white text-[11px] font-bold flex items-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5" />새 아이 추가
                  </button>
                </div>

                <div className="space-y-1.5">
                  {savedProfiles.map((p) => {
                    const isCurrent = p.profile.id === state.profile.id;
                    return (
                      <div
                        key={p.profile.id}
                        className={`rounded-2xl px-3 py-2.5 border-2 flex items-center justify-between gap-2 ${
                          isCurrent
                            ? 'bg-amber-50 border-amber-300'
                            : 'bg-[#FFFDF8] border-[#EFE5D3]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl">{p.profile.avatar}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#2B2620] truncate">
                              {p.profile.name} (초{p.profile.grade})
                            </p>
                            <p className="text-[11px] text-[#847767]">
                              ⭐ {p.stars}개 · 뽑기권 {p.drawTickets}장
                            </p>
                          </div>
                        </div>
                        {isCurrent ? (
                          <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-amber-200 text-amber-900">
                            사용 중
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSwitchChild(p.profile.id);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#2B2620] text-white text-xs font-bold"
                          >
                            전환
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 별 보너스 지급 · 차감 & 뽑기권 조정 */}
              <div className="tactile-card rounded-3xl p-4 space-y-3 bg-[#FFFDF7] border-amber-200">
                <h3 className="font-display text-lg text-[#2B2620]">⭐ 보너스 별 · 뽑기권 조정</h3>

                <div className="flex items-center justify-between rounded-2xl bg-[#FFF8EB] border border-[#F0E1C6] px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Ticket className="w-4 h-4 text-purple-600" />
                    현재 뽑기권: <span className="text-purple-700">{state.drawTickets}장</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustTickets(-1)}
                      className="px-3 py-1 rounded-lg bg-white border border-[#E6D7BF] text-xs font-bold"
                    >
                      -1장
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustTickets(1)}
                      className="px-3 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold"
                    >
                      +1장
                    </button>
                  </div>
                </div>

                {state.today.ticketGranted && (
                  <button
                    type="button"
                    onClick={resetTodayApproval}
                    className="w-full rounded-xl py-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    오늘 부모 확인(승인) 상태 초기화
                  </button>
                )}

                {/* 빠른 보너스 개수 선택 */}
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 3, 5, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setManualStars(n)}
                      className={`py-1.5 rounded-xl text-xs font-extrabold border-2 ${
                        manualStars === n
                          ? 'bg-amber-100 border-amber-400 text-amber-900'
                          : 'bg-white border-[#EFE5D3] text-[#5D5245]'
                      }`}
                    >
                      ⭐ {n}개
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                      별 개수
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={manualStars}
                      onChange={(e) => setManualStars(Math.max(1, Number(e.target.value)))}
                      className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2 text-sm font-bold text-center"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                      사유 (선택)
                    </label>
                    <input
                      type="text"
                      value={manualReason}
                      onChange={(e) => setManualReason(e.target.value)}
                      placeholder="예: 스스로 잘 정리해서 칭찬 별!"
                      className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2 text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => adjustStars(1)}
                    className="tactile-btn rounded-xl py-2.5 bg-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Star className="w-3.5 h-3.5 fill-white" />
                    보너스 별 +{manualStars} 지급
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStars(-1)}
                    className="tactile-btn rounded-xl py-2.5 bg-[#F3E9D8] text-[#5D5245] text-xs font-bold"
                  >
                    별 -{manualStars} 차감
                  </button>
                </div>
              </div>

              {/* 교환한 상품 환불 관리 */}
              <div className="tactile-card rounded-3xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg text-[#2B2620]">교환한 상품 환불하기</h3>
                  <span className="text-[11px] font-semibold text-[#8A7D6D]">별 즉시 복구</span>
                </div>
                {(() => {
                  const redeemLogs = state.logs.filter((l) => l.type === 'redeem');
                  if (redeemLogs.length === 0) {
                    return (
                      <p className="text-xs text-[#8D8070] py-2">
                        아직 교환한 상품 내역이 없어요.
                      </p>
                    );
                  }
                  return (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                      {redeemLogs.slice(0, 15).map((log) => {
                        const isRefunded = Boolean(log.refundedAt);
                        const cost = Math.abs(log.starDelta);
                        return (
                          <div
                            key={log.id}
                            className={`rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 ${
                              isRefunded
                                ? 'bg-[#F8F4EC] border-[#EAE0CE] opacity-65'
                                : 'bg-[#FFFDF8] border-[#EFE5D3]'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-xs font-bold truncate ${
                                  isRefunded ? 'line-through text-[#8E8272]' : 'text-[#2B2620]'
                                }`}
                              >
                                {log.title.replace(/^상품 교환:\s*/, '')}
                              </p>
                              <p className="text-[11px] text-[#8E8272]">
                                {formatShortDate(log.date)} · ⭐{cost}개
                                {log.detail ? ` · ${log.detail}` : ''}
                              </p>
                            </div>
                            {isRefunded ? (
                              <span className="text-[10px] font-extrabold px-2 py-1 rounded-full bg-slate-200 text-slate-600 shrink-0">
                                환불 완료
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onRefundRedeem(log.id);
                                  showToast(res.message);
                                }}
                                className="tactile-btn px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-extrabold flex items-center gap-1 shrink-0"
                              >
                                <RotateCcw className="w-3 h-3" />
                                환불
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* 아이 프로필 & 효과음 */}
              <div className="tactile-card rounded-3xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg text-[#2B2620]">아이 이름 · 학년 · 효과음</h3>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                    }
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5EDE0] text-xs font-bold text-[#4D4438]"
                  >
                    {state.soundEnabled ? (
                      <>
                        <Volume2 className="w-4 h-4 text-emerald-600" /> 효과음 켜짐
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-4 h-4 text-[#8E8170]" /> 효과음 꺼짐
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={state.profile.name}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, name: e.target.value },
                      }))
                    }
                    className="col-span-2 rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2 text-sm font-bold"
                    placeholder="아이 이름"
                  />
                  <select
                    value={state.profile.grade}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, grade: Number(e.target.value) },
                      }))
                    }
                    className="rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-2.5 py-2 text-sm font-bold"
                  >
                    {[1, 2, 3, 4, 5, 6].map((g) => (
                      <option key={g} value={g}>
                        초{g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {CHARACTERS.map((char) => (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          profile: {
                            ...prev.profile,
                            avatar: char.emoji,
                            characterId: char.id,
                          },
                        }))
                      }
                      className={`w-10 h-10 rounded-xl text-xl shrink-0 border-2 ${
                        state.profile.characterId === char.id
                          ? 'bg-amber-100 border-amber-400'
                          : 'bg-[#FFFDF8] border-[#EFE5D3]'
                      }`}
                    >
                      {char.emoji}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.keys(THEMES) as ThemeId[]).map((tid) => {
                    const t = THEMES[tid];
                    const selected = state.profile.theme === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() =>
                          onUpdateState((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, theme: tid },
                          }))
                        }
                        className="rounded-xl py-2 px-1 text-[11px] font-bold border-2 flex flex-col items-center gap-1"
                        style={
                          selected
                            ? {
                                backgroundColor: t.accentSoft,
                                borderColor: t.accent,
                                color: t.accentDark,
                              }
                            : {
                                backgroundColor: '#FFFDF8',
                                borderColor: '#EFE5D3',
                                color: '#6E6355',
                              }
                        }
                      >
                        <span
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: t.accent }}
                        />
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 설정 코드 직접 붙여넣기 */}
              <div className="tactile-card rounded-3xl p-4 space-y-2.5">
                <h3 className="font-display text-lg text-[#2B2620]">설정 코드 복사 · 적용</h3>
                <button
                  type="button"
                  onClick={handleCopyTemplate}
                  className="tactile-btn w-full rounded-xl py-2 bg-[#F5EDE0] text-[#4C4337] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  할 일·상품·뽑기 규칙 코드 복사
                </button>
                <textarea
                  rows={2}
                  value={templateInput}
                  onChange={(e) => setTemplateInput(e.target.value)}
                  placeholder="다른 폰에서 복사한 설정 코드를 붙여넣고 적용하세요"
                  className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] p-2.5 text-xs font-mono"
                />
                <button
                  type="button"
                  disabled={!templateInput.trim()}
                  onClick={handleApplyTemplate}
                  className="tactile-btn w-full rounded-xl py-2 bg-[#2B2620] text-white text-xs font-bold disabled:opacity-40"
                >
                  설정 코드 적용하기
                </button>
              </div>

              {/* 부모 PIN 변경 */}
              <form onSubmit={handleChangePin} className="tactile-card rounded-3xl p-4 space-y-2.5">
                <h3 className="font-display text-lg text-[#2B2620]">부모님 비밀번호 변경</h3>
                <div className="flex gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="새 숫자 4자리"
                    className="flex-1 rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2 text-sm font-bold tracking-[0.3em] text-center"
                  />
                  <button
                    type="submit"
                    className="tactile-btn px-4 rounded-xl bg-[#2B2620] text-white text-xs font-bold"
                  >
                    변경
                  </button>
                </div>
              </form>

              {/* 전체 JSON 백업/복원 & 프로필 삭제 */}
              <div className="tactile-card rounded-3xl p-4 space-y-3">
                <h3 className="font-display text-lg text-[#2B2620]">전체 데이터 백업 · 복원</h3>
                <button
                  type="button"
                  onClick={handleCopyBackup}
                  className="tactile-btn w-full rounded-xl py-2.5 bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  전체 데이터 백업 복사 (JSON)
                </button>
                <textarea
                  rows={2}
                  value={backupInput}
                  onChange={(e) => setBackupInput(e.target.value)}
                  placeholder="백업해 둔 JSON을 붙여넣어 복원할 수 있어요"
                  className="w-full rounded-xl border-2 border-[#EFE5D3] bg-[#FFFDF8] p-2.5 text-xs font-mono"
                />
                <button
                  type="button"
                  disabled={!backupInput.trim()}
                  onClick={handleRestoreBackup}
                  className="tactile-btn w-full rounded-xl py-2 bg-[#F5EDE0] text-[#4C4337] text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-45"
                >
                  <Upload className="w-3.5 h-3.5" />
                  백업에서 복원하기
                </button>

                <div className="pt-2 border-t border-[#EFE5D3]">
                  <button
                    type="button"
                    onClick={handleDeleteProfile}
                    className="w-full rounded-xl py-2 bg-red-50 border border-red-200 text-red-600 text-xs font-bold"
                  >
                    「{state.profile.name}」 프로필 삭제하기
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
