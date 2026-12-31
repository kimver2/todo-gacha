import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckSquare, Gift, Grid3X3, Lock, Palette, Star, Ticket } from 'lucide-react';
import {
  AppState,
  ChildId,
  ChildProfile,
  GachaSlot,
  RewardItem,
  SharedTemplatePayload,
  ThemeId,
} from './types';
import { THEMES } from './lib/defaults';
import { CharacterDef, getCharacterById } from './lib/characters';
import { createId, getBoardStats, getTodosForDate } from './lib/gacha';
import {
  clearPresetFromUrl,
  createNewChildState,
  deleteChildProfile,
  getPresetFromUrl,
  loadActiveChildId,
  loadChildState,
  saveActiveChildId,
  saveChildState,
  syncStateWithCalendar,
} from './lib/storage';
import { getTodayKey } from './lib/date';
import {
  playApproveSound,
  playCharacterSound,
  playCheckSound,
  playGachaSound,
  playRewardSound,
} from './lib/sound';
import { OnboardingView } from './components/OnboardingView';
import { CharacterPickerModal } from './components/CharacterPickerModal';
import { TodoView } from './components/TodoView';
import { GachaView } from './components/GachaView';
import { ShopView } from './components/ShopView';
import { PinModal } from './components/PinModal';
import { ParentSettingsModal } from './components/ParentSettingsModal';

type MainTab = 'todos' | 'gacha' | 'shop';

interface BurstParticle {
  id: number;
  emoji: string;
  tx: number;
  ty: number;
  rot: number;
}

export default function App() {
  const [urlPreset, setUrlPreset] = useState<SharedTemplatePayload | null>(() =>
    getPresetFromUrl(),
  );
  const [activeChildId, setActiveChildId] = useState<ChildId | null>(() => loadActiveChildId());
  const [state, setState] = useState<AppState | null>(() => {
    const initialId = loadActiveChildId();
    return initialId ? loadChildState(initialId) : null;
  });
  const [addingChild, setAddingChild] = useState(false);

  const [activeTab, setActiveTab] = useState<MainTab>('todos');
  const [settingsPinOpen, setSettingsPinOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [charPickerOpen, setCharPickerOpen] = useState(false);

  // 캐릭터 클릭 애니메이션 & 파티클 & 말풍선 상태
  const [charAnimKey, setCharAnimKey] = useState(0);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [charBubble, setCharBubble] = useState<string | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  // 아이별 독립 localStorage 저장
  useEffect(() => {
    if (activeChildId && state) {
      saveChildState(activeChildId, state);
    }
  }, [activeChildId, state]);

  // 앱 복귀/포커스 시 자정(일일 초기화) 및 매월 1일(뽑기판 갱신) 자동 동기화
  useEffect(() => {
    if (!activeChildId) return;
    const syncNow = () => {
      setState((prev) => {
        if (!prev) return prev;
        const synced = syncStateWithCalendar(prev);
        return synced === prev ? prev : synced;
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncNow();
    };
    window.addEventListener('focus', syncNow);
    document.addEventListener('visibilitychange', onVisibility);
    const interval = window.setInterval(syncNow, 60_000);
    return () => {
      window.removeEventListener('focus', syncNow);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(interval);
    };
  }, [activeChildId]);

  const handleOnboardingComplete = (
    profile: Omit<ChildProfile, 'id'>,
    parentPin: string,
    template?: SharedTemplatePayload | null,
  ) => {
    const fresh = createNewChildState(profile, parentPin, template);
    saveChildState(fresh.profile.id, fresh);
    saveActiveChildId(fresh.profile.id);
    setActiveChildId(fresh.profile.id);
    setState(fresh);
    setAddingChild(false);
    setActiveTab('todos');
    if (urlPreset) {
      clearPresetFromUrl();
      setUrlPreset(null);
    }
  };

  const handleSwitchChild = useCallback((childId: ChildId) => {
    const loaded = loadChildState(childId);
    if (!loaded) return;
    saveActiveChildId(childId);
    setActiveChildId(childId);
    setState(loaded);
    setActiveTab('todos');
    setCharAnimKey(0);
    setCharBubble(null);
    setParticles([]);
  }, []);

  const handleDeleteCurrentChild = useCallback(() => {
    if (!activeChildId) return;
    const nextId = deleteChildProfile(activeChildId);
    setActiveChildId(nextId);
    setState(nextId ? loadChildState(nextId) : null);
    setActiveTab('todos');
  }, [activeChildId]);

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => (prev ? updater(prev) : prev));
  }, []);

  const handleToggleTodo = useCallback(
    (todoId: string) => {
      if (!state) return;
      const already = state.today.checkedIds.includes(todoId);
      playCheckSound(state.soundEnabled, !already);
      setState((prev) => {
        if (!prev) return prev;
        const exists = prev.today.checkedIds.includes(todoId);
        const nextChecked = exists
          ? prev.today.checkedIds.filter((id) => id !== todoId)
          : [...prev.today.checkedIds, todoId];
        return {
          ...prev,
          today: {
            ...prev.today,
            checkedIds: nextChecked,
          },
        };
      });
    },
    [state],
  );

  const handleParentUpdateChecks = useCallback((nextCheckedIds: string[]) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        today: {
          ...prev.today,
          checkedIds: nextCheckedIds,
        },
      };
    });
  }, []);

  const handleParentApprove = useCallback(() => {
    if (!state || state.today.ticketGranted) return;
    const now = new Date();
    const todayKey = getTodayKey(now);
    playApproveSound(state.soundEnabled);

    setState((prev) => {
      if (!prev || prev.today.ticketGranted) return prev;
      return {
        ...prev,
        drawTickets: prev.drawTickets + 1,
        lastApprovedDate: todayKey,
        today: {
          ...prev.today,
          approvedAt: now.toISOString(),
          ticketGranted: true,
        },
        logs: [
          {
            id: createId('log'),
            type: 'approve' as const,
            date: todayKey,
            timestamp: now.toISOString(),
            title: '오늘 할 일 부모님 확인 완료!',
            starDelta: 0,
            detail: '뽑기권 +1장 획득',
          },
          ...prev.logs,
        ].slice(0, 120),
      };
    });
    setActiveTab('gacha');
  }, [state]);

  const handleDrawSlot = useCallback(
    (slotIndex: number): GachaSlot | null => {
      if (!state || state.drawTickets <= 0) return null;
      const target = state.gachaBoard.slots.find((s) => s.index === slotIndex);
      if (!target || target.openedAt !== null) return null;

      const now = new Date();
      const todayKey = getTodayKey(now);
      const updatedSlot: GachaSlot = {
        ...target,
        openedAt: now.toISOString(),
        openedDate: todayKey,
      };

      playGachaSound(state.soundEnabled, updatedSlot.rank, updatedSlot.bonusDraw);

      setState((prev) => {
        if (!prev || prev.drawTickets <= 0) return prev;
        const current = prev.gachaBoard.slots.find((s) => s.index === slotIndex);
        if (!current || current.openedAt !== null) return prev;

        const nextSlots = prev.gachaBoard.slots.map((s) =>
          s.index === slotIndex ? updatedSlot : s,
        );
        const ticketDelta = updatedSlot.bonusDraw ? 0 : -1;

        return {
          ...prev,
          stars: prev.stars + updatedSlot.stars,
          drawTickets: Math.max(0, prev.drawTickets + ticketDelta),
          gachaBoard: {
            ...prev.gachaBoard,
            slots: nextSlots,
          },
          logs: [
            {
              id: createId('log'),
              type: 'draw' as const,
              date: todayKey,
              timestamp: now.toISOString(),
              title: `${updatedSlot.index}번 뽑기 → ${updatedSlot.rank}등!`,
              starDelta: updatedSlot.stars,
              detail: updatedSlot.bonusDraw ? '보너스 뽑기권 +1장!' : undefined,
            },
            ...prev.logs,
          ].slice(0, 120),
        };
      });

      return updatedSlot;
    },
    [state],
  );

  const handleRedeemReward = useCallback(
    (reward: RewardItem) => {
      if (!state || state.stars < reward.cost) return;
      const now = new Date();
      const todayKey = getTodayKey(now);
      playRewardSound(state.soundEnabled);

      setState((prev) => {
        if (!prev || prev.stars < reward.cost) return prev;
        const isExtraDraw = reward.effect === 'extra_draw';
        return {
          ...prev,
          stars: prev.stars - reward.cost,
          drawTickets: isExtraDraw ? prev.drawTickets + 1 : prev.drawTickets,
          logs: [
            {
              id: createId('log'),
              type: 'redeem' as const,
              date: todayKey,
              timestamp: now.toISOString(),
              title: `상품 교환: ${reward.emoji} ${reward.title}`,
              starDelta: -reward.cost,
              detail: isExtraDraw ? '뽑기권 +1장 충전' : undefined,
              rewardEffect: reward.effect,
            },
            ...prev.logs,
          ].slice(0, 120),
        };
      });
    },
    [state],
  );

  const handleRefundRedeem = useCallback(
    (logId: string): { ok: boolean; message: string; refundedStars?: number } => {
      if (!state) return { ok: false, message: '데이터를 찾을 수 없어요.' };
      const target = state.logs.find((l) => l.id === logId);
      if (!target || target.type !== 'redeem') {
        return { ok: false, message: '교환 내역을 찾을 수 없어요.' };
      }
      if (target.refundedAt) {
        return { ok: false, message: '이미 환불된 상품이에요.' };
      }

      const isExtraDraw =
        target.rewardEffect === 'extra_draw' ||
        Boolean(target.detail?.includes('뽑기권 +1장'));
      if (isExtraDraw && state.drawTickets < 1) {
        return {
          ok: false,
          message: '이미 뽑기권을 사용해서 환불할 수 없어요.',
        };
      }

      const refundStars = Math.abs(target.starDelta);
      const now = new Date();
      const todayKey = getTodayKey(now);
      const cleanTitle = target.title.replace(/^상품 교환:\s*/, '');
      playRewardSound(state.soundEnabled);

      setState((prev) => {
        if (!prev) return prev;
        const current = prev.logs.find((l) => l.id === logId);
        if (!current || current.type !== 'redeem' || current.refundedAt) return prev;
        if (isExtraDraw && prev.drawTickets < 1) return prev;

        const updatedLogs = prev.logs.map((l) =>
          l.id === logId ? { ...l, refundedAt: now.toISOString() } : l,
        );

        return {
          ...prev,
          stars: prev.stars + refundStars,
          drawTickets: isExtraDraw ? Math.max(0, prev.drawTickets - 1) : prev.drawTickets,
          logs: [
            {
              id: createId('log'),
              type: 'refund' as const,
              date: todayKey,
              timestamp: now.toISOString(),
              title: `상품 환불: ${cleanTitle}`,
              starDelta: refundStars,
              detail: isExtraDraw ? '뽑기권 -1장 회수 · 별 복구' : '교환 취소 · 별 복구',
            },
            ...updatedLogs,
          ].slice(0, 120),
        };
      });

      return {
        ok: true,
        refundedStars: refundStars,
        message: isExtraDraw
          ? `「${cleanTitle}」 환불 완료! 별 ⭐${refundStars}개가 돌아왔고 뽑기권 1장을 회수했어요.`
          : `「${cleanTitle}」 환불 완료! 별 ⭐${refundStars}개가 돌아왔어요.`,
      };
    },
    [state],
  );

  const handleGiveBonusStars = useCallback(
    (amount: number, reason: string) => {
      if (!state) return;
      const safeAmount = Math.max(1, Math.floor(amount));
      const now = new Date();
      const todayKey = getTodayKey(now);
      const label = reason.trim() || '부모님 보너스 별 지급';
      playRewardSound(state.soundEnabled);

      setState((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          stars: prev.stars + safeAmount,
          logs: [
            {
              id: createId('log'),
              type: 'manual' as const,
              date: todayKey,
              timestamp: now.toISOString(),
              title: `🌟 ${label}`,
              starDelta: safeAmount,
              detail: '부모님 보너스',
            },
            ...prev.logs,
          ].slice(0, 120),
        };
      });
    },
    [state],
  );

  const handleTapHeaderCharacter = (character: CharacterDef) => {
    if (!state) return;
    const nextKey = charAnimKey + 1;
    setCharAnimKey(nextKey);
    playCharacterSound(state.soundEnabled, character.id);

    const angles = [-135, -100, -65, -30, 15, 55];
    const burst: BurstParticle[] = angles.map((deg, idx) => {
      const rad = (deg * Math.PI) / 180;
      const dist = 42 + (idx % 2) * 18;
      return {
        id: nextKey * 10 + idx,
        emoji: character.particles[idx % character.particles.length],
        tx: Math.round(Math.cos(rad) * dist),
        ty: Math.round(Math.sin(rad) * dist),
        rot: (idx % 2 === 0 ? 1 : -1) * (18 + idx * 7),
      };
    });
    setParticles(burst);

    const quote = character.quotes[nextKey % character.quotes.length];
    setCharBubble(quote);

    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setCharBubble(null);
      setParticles([]);
    }, 1700);
  };

  const handleSelectCharacter = (character: CharacterDef, theme: ThemeId) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          avatar: character.emoji,
          characterId: character.id,
          theme,
        },
      };
    });
    setTimeout(() => {
      handleTapHeaderCharacter(character);
    }, 80);
  };

  const todayTodos = useMemo(
    () => (state ? getTodosForDate(state.todos, state.today.date) : []),
    [state],
  );
  const boardStats = useMemo(
    () => (state ? getBoardStats(state.gachaBoard) : null),
    [state],
  );

  // 처음 시작하거나 새 아이 추가할 때 온보딩 표시 (또는 ?preset= 링크로 처음 들어왔을 때)
  if (!activeChildId || !state || !boardStats || addingChild) {
    return (
      <OnboardingView
        initialPreset={urlPreset}
        canCancel={addingChild && Boolean(state)}
        onCancel={() => setAddingChild(false)}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  const palette = THEMES[state.profile.theme] ?? THEMES.coral;
  const character = getCharacterById(state.profile.characterId);

  return (
    <div className="min-h-dvh flex flex-col bg-[#FFFBF2] text-[#2B2620]">
      {/* 상단 고정 헤더 */}
      <header className="sticky top-0 z-30 bg-[#FFFBF2]/95 backdrop-blur-sm border-b-2 border-[#EFE5D3] px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2 relative">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* 이름 왼편 인터랙티브 캐릭터 버튼 */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => handleTapHeaderCharacter(character)}
                className="w-13 h-13 rounded-2xl border-2 flex items-center justify-center text-3xl shadow-sm active:scale-95 transition-transform cursor-pointer relative overflow-visible"
                style={{
                  backgroundColor: character.accentBg,
                  borderColor: character.accentBorder,
                }}
                aria-label={`${character.name} 애니메이션 보기`}
                title="캐릭터를 눌러보세요!"
              >
                <span
                  key={charAnimKey}
                  className={`inline-block select-none ${
                    charAnimKey > 0 ? character.animationClass : ''
                  }`}
                >
                  {character.emoji}
                </span>
              </button>

              {/* 캐릭터 전용 파티클 버스트 */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-40">
                {particles.map((p) => (
                  <span
                    key={p.id}
                    className="animate-particle absolute text-lg select-none"
                    style={
                      {
                        '--tx': `${p.tx}px`,
                        '--ty': `${p.ty}px`,
                        '--rot': `${p.rot}deg`,
                      } as React.CSSProperties
                    }
                  >
                    {p.emoji}
                  </span>
                ))}
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-display text-xl text-[#2B2620] truncate">
                  {state.profile.name}
                </h1>
                <span
                  className="text-[11px] font-extrabold px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: palette.badgeBg,
                    color: palette.badgeText,
                  }}
                >
                  초{state.profile.grade}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCharPickerOpen(true)}
                className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#7C6F5F] hover:text-[#2B2620] transition-colors"
              >
                <Palette className="w-3 h-3" />
                <span>캐릭터 변경</span>
              </button>
            </div>
          </div>

          {/* 캐릭터 터치 말풍선 */}
          {charBubble && (
            <div
              key={charAnimKey}
              className="pointer-events-none absolute left-2 top-15 z-50 px-3.5 py-2 rounded-2xl bg-[#2B2620] text-white text-xs font-bold shadow-xl animate-pop-in max-w-[260px]"
            >
              <span className="mr-1">{character.emoji}</span>
              {charBubble}
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            {/* 보유 별 뱃지 */}
            <button
              type="button"
              onClick={() => setActiveTab('shop')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-display text-base"
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              {state.stars}
            </button>

            {/* 뽑기권 뱃지 */}
            {state.drawTickets > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('gacha')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-purple-100 border-2 border-purple-300 text-purple-900 font-display text-base"
              >
                <Ticket className="w-4 h-4 text-purple-600" />
                {state.drawTickets}
              </button>
            )}

            {/* 부모 설정 버튼 */}
            <button
              type="button"
              onClick={() => setSettingsPinOpen(true)}
              className="w-10 h-10 rounded-2xl bg-white border-2 border-[#EFE5D3] flex items-center justify-center text-[#6B5F50] hover:bg-[#FAF2E4]"
              aria-label="부모님 설정"
              title="부모님 설정"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="flex-1 px-4 pt-4 pb-24">
        <div className="max-w-md mx-auto">
          {activeTab === 'todos' && (
            <TodoView
              todayDate={state.today.date}
              todos={todayTodos}
              checkedIds={state.today.checkedIds}
              ticketGranted={state.today.ticketGranted}
              drawTickets={state.drawTickets}
              parentPin={state.parentPin}
              recentLogs={state.logs}
              palette={palette}
              onToggleTodo={handleToggleTodo}
              onParentUpdateChecks={handleParentUpdateChecks}
              onParentApprove={handleParentApprove}
              onGoToGacha={() => setActiveTab('gacha')}
            />
          )}

          {activeTab === 'gacha' && (
            <GachaView
              childName={state.profile.name}
              character={character}
              board={state.gachaBoard}
              drawTickets={state.drawTickets}
              palette={palette}
              onDrawSlot={handleDrawSlot}
              onGoToTodos={() => setActiveTab('todos')}
              onGoToShop={() => setActiveTab('shop')}
            />
          )}

          {activeTab === 'shop' && (
            <ShopView
              stars={state.stars}
              drawTickets={state.drawTickets}
              remainingBoardSlots={boardStats.remainingSlots}
              rewards={state.rewards}
              logs={state.logs}
              parentPin={state.parentPin}
              palette={palette}
              onRedeemReward={handleRedeemReward}
              onRefundRedeem={handleRefundRedeem}
              onGiveBonusStars={handleGiveBonusStars}
              onGoToGacha={() => setActiveTab('gacha')}
            />
          )}
        </div>
      </main>

      {/* 하단 3탭 네비게이션 */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t-2 border-[#EFE5D3] px-3 pt-2 safe-pb">
        <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
          {(
            [
              { id: 'todos', label: '오늘 할 일', icon: CheckSquare },
              { id: 'gacha', label: '이달 뽑기판', icon: Grid3X3 },
              { id: 'shop', label: '별 상점', icon: Gift },
            ] as Array<{ id: MainTab; label: string; icon: React.FC<{ className?: string }> }>
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className="relative flex flex-col items-center justify-center py-2 rounded-2xl transition-all"
                style={
                  active
                    ? {
                        backgroundColor: palette.accentSoft,
                        color: palette.accentDark,
                      }
                    : {
                        color: '#867968',
                      }
                }
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
                <span className={`text-xs mt-1 ${active ? 'font-extrabold' : 'font-semibold'}`}>
                  {label}
                </span>

                {id === 'gacha' && state.drawTickets > 0 && (
                  <span className="absolute top-1 right-4 min-w-5 h-5 px-1 rounded-full bg-purple-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm">
                    {state.drawTickets}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 아이 캐릭터 변경 모달 */}
      <CharacterPickerModal
        open={charPickerOpen}
        currentCharacterId={state.profile.characterId}
        currentTheme={state.profile.theme}
        soundEnabled={state.soundEnabled}
        childName={state.profile.name}
        onSelect={handleSelectCharacter}
        onClose={() => setCharPickerOpen(false)}
      />

      {/* 부모 설정 진입 PIN 모달 */}
      <PinModal
        open={settingsPinOpen}
        title="부모님 설정"
        subtitle="할 일, 상품, 뽑기판, 공유 설정은 PIN을 입력하세요"
        expectedPin={state.parentPin}
        onClose={() => setSettingsPinOpen(false)}
        onSuccess={() => {
          setSettingsPinOpen(false);
          setSettingsOpen(true);
        }}
      />

      {/* 부모 설정 전체 모달 */}
      <ParentSettingsModal
        open={settingsOpen}
        state={state}
        onUpdateState={updateState}
        onRefundRedeem={handleRefundRedeem}
        onSwitchChild={handleSwitchChild}
        onAddNewChild={() => setAddingChild(true)}
        onDeleteCurrentChild={handleDeleteCurrentChild}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
