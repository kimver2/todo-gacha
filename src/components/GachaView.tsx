import React, { useMemo, useState } from 'react';
import { Gift, Sparkles, Star, Ticket } from 'lucide-react';
import { GachaBoard, GachaRank, GachaSlot } from '../types';
import { ThemePalette } from '../lib/defaults';
import { CharacterDef } from '../lib/characters';
import { formatMonthLabel, formatShortDate } from '../lib/date';
import { getBoardStats } from '../lib/gacha';

interface GachaViewProps {
  childName: string;
  character: CharacterDef;
  board: GachaBoard;
  drawTickets: number;
  palette: ThemePalette;
  onDrawSlot: (slotIndex: number) => GachaSlot | null;
  onGoToTodos: () => void;
  onGoToShop: () => void;
}

const RANK_STYLES: Record<
  GachaRank,
  {
    bg: string;
    border: string;
    text: string;
    stampBg: string;
    medal: string;
    headline: string;
  }
> = {
  1: {
    bg: '#FEF3C7',
    border: '#F59E0B',
    text: '#92400E',
    stampBg: '#FDE047',
    medal: '👑',
    headline: '1등 대박 당첨!!',
  },
  2: {
    bg: '#E0F2FE',
    border: '#0284C7',
    text: '#075985',
    stampBg: '#7DD3FC',
    medal: '🥈',
    headline: '2등 엄청나요!',
  },
  3: {
    bg: '#D1FAE5',
    border: '#10B981',
    text: '#065F46',
    stampBg: '#6EE7B7',
    medal: '🥉',
    headline: '3등 축하해요!',
  },
  4: {
    bg: '#F3E8FF',
    border: '#9333EA',
    text: '#6B21A8',
    stampBg: '#D8B4FE',
    medal: '🍀',
    headline: '4등 행운 보너스!',
  },
  5: {
    bg: '#F5EFE6',
    border: '#C9B393',
    text: '#6B553A',
    stampBg: '#EADBC5',
    medal: '⭐',
    headline: '5등 별 획득!',
  },
};

const SLOT_WATERMARKS = ['★', '🍀', '🎁', '⚡', '👑'];

export const GachaView: React.FC<GachaViewProps> = ({
  childName,
  character,
  board,
  drawTickets,
  palette,
  onDrawSlot,
  onGoToTodos,
  onGoToShop,
}) => {
  const [peelingIndex, setPeelingIndex] = useState<number | null>(null);
  const [resultSlot, setResultSlot] = useState<GachaSlot | null>(null);

  const stats = useMemo(() => getBoardStats(board), [board]);
  const canDraw = drawTickets > 0 && stats.remainingSlots > 0;

  const handleSlotTap = (slot: GachaSlot) => {
    if (slot.openedAt !== null || !canDraw || peelingIndex !== null) return;
    setPeelingIndex(slot.index);
    setTimeout(() => {
      const opened = onDrawSlot(slot.index);
      setPeelingIndex(null);
      if (opened) {
        setResultSlot(opened);
      }
    }, 240);
  };

  const resultStyle = resultSlot ? RANK_STYLES[resultSlot.rank] : null;

  return (
    <div className="space-y-4 pb-6">
      {/* === 진짜 완구점 / 문방구 종이 뽑기판 전체 보드 === */}
      <section className="rounded-[28px] overflow-hidden border-[4px] border-[#991B1B] bg-[#C8231E] shadow-[0_7px_0_#7F1D1D]">
        {/* 1. 완구점 빨강-노랑 줄무늬 차양 */}
        <div className="h-3.5 toy-shop-stripes border-b-2 border-[#991B1B]" />

        {/* 2. 레트로 문방구 상단 간판 (캐릭터 마스코트 + 별빛) */}
        <div className="relative px-3.5 pt-3.5 pb-3 bg-gradient-to-b from-[#DC2626] to-[#B91C1C] overflow-hidden">
          {/* 배경 방사형 빛줄기 SVG */}
          <svg
            viewBox="0 0 320 120"
            className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
            preserveAspectRatio="none"
          >
            <g fill="#FDE047">
              <polygon points="160,60 0,0 45,0" />
              <polygon points="160,60 95,0 135,0" />
              <polygon points="160,60 185,0 225,0" />
              <polygon points="160,60 275,0 320,0" />
              <polygon points="160,60 320,45 320,85" />
              <polygon points="160,60 0,45 0,85" />
              <polygon points="160,60 20,120 70,120" />
              <polygon points="160,60 250,120 300,120" />
            </g>
          </svg>

          <div className="relative flex items-center justify-between gap-2">
            {/* 왼쪽 마스코트 뱃지 */}
            <div className="w-14 h-14 rounded-2xl bg-[#FEF08A] border-[3px] border-[#F59E0B] shadow-[0_3px_0_#92400E] flex items-center justify-center text-3xl shrink-0 -rotate-3">
              {character.emoji}
            </div>

            {/* 중앙 간판 타이틀 */}
            <div className="flex-1 text-center">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF08A] text-[#991B1B] text-[10px] font-extrabold tracking-tight shadow-sm mb-1">
                <span>★</span>
                <span>{formatMonthLabel(board.month)} · 매월 1일 새 판!</span>
                <span>★</span>
              </div>
              <h2
                className="font-display text-[23px] sm:text-2xl text-[#FEF08A] leading-tight tracking-wide"
                style={{
                  textShadow: '0 2px 0 #7F1D1D, 1px 0 0 #7F1D1D, -1px 0 0 #7F1D1D',
                }}
              >
                {childName} 보물 뽑기판
              </h2>
            </div>

            {/* 오른쪽 남은 칸 뱃지 */}
            <div className="w-14 h-14 rounded-2xl bg-[#FFFBEB] border-[3px] border-[#F59E0B] shadow-[0_3px_0_#92400E] flex flex-col items-center justify-center shrink-0 rotate-3">
              <span className="text-[9px] font-extrabold text-[#991B1B] leading-none">남은칸</span>
              <span className="font-display text-xl text-[#B91C1C] leading-tight">
                {stats.remainingSlots}
              </span>
              <span className="text-[9px] font-bold text-[#9A7B4F] leading-none">
                /{board.totalSlots}
              </span>
            </div>
          </div>

          {/* 3. 완구점 스타일 경품 안내판 (1등~5등 남은 개수) */}
          <div className="relative mt-3 rounded-2xl bg-[#7F1D1D]/55 border-2 border-[#FACC15]/80 p-2">
            <div className="grid grid-cols-5 gap-1">
              {stats.byRank.map((item) => {
                const rs = RANK_STYLES[item.rank];
                const empty = item.remaining === 0;
                return (
                  <div
                    key={item.rank}
                    className={`rounded-xl px-1 py-1.5 text-center border-2 transition-opacity ${
                      empty ? 'opacity-40 grayscale' : ''
                    }`}
                    style={{
                      backgroundColor: rs.bg,
                      borderColor: rs.border,
                      color: rs.text,
                    }}
                  >
                    <div className="text-[11px] font-extrabold leading-none flex items-center justify-center gap-0.5">
                      <span>{rs.medal}</span>
                      <span>{item.label}</span>
                    </div>
                    <div className="text-[10px] font-extrabold mt-1 leading-none">
                      ⭐{item.stars}
                      {item.bonusDraw ? '+🎟️' : ''}
                    </div>
                    <div className="mt-1 inline-block px-1.5 py-0.5 rounded-full bg-white/80 text-[10px] font-display leading-none">
                      {item.remaining}/{item.total}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-center font-bold text-[#FEF08A]">
              🍀 4등 뽑으면 별 +2개 &amp; <span className="underline decoration-wavy">한 번 더 뽑기!</span>
            </p>
          </div>
        </div>

        {/* 4. 뽑기권 상태 안내 스트립 */}
        <div className="px-3 pb-2.5 bg-[#B91C1C]">
          {stats.remainingSlots === 0 ? (
            <div className="rounded-2xl bg-[#FEF08A] border-2 border-[#F59E0B] p-2.5 text-center text-[#78350F]">
              <p className="font-display text-base">
                🏆 이번 달 {board.totalSlots}칸 올클리어 완판!!
              </p>
              <p className="text-[11px] font-bold">
                다음 달 1일 새 뽑기판이 열려요! (부모 설정에서 바로 새 판 생성 가능)
              </p>
            </div>
          ) : drawTickets > 0 ? (
            <div className="rounded-2xl bg-[#FEF08A] border-2 border-[#F59E0B] px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-[0_3px_0_#92400E]">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#DC2626] text-[#FEF08A] flex items-center justify-center shrink-0">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-lg text-[#7F1D1D] leading-tight">
                    뽑기권 {drawTickets}장! 번호를 뜯어보세요!
                  </p>
                  <p className="text-[11px] font-bold text-[#92400E]">
                    마음에 드는 종이 번호를 꾹 눌러 보세요 ✨
                  </p>
                </div>
              </div>
              <Sparkles className="w-5 h-5 text-[#DC2626] shrink-0" />
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FFFBEB] border-2 border-[#F59E0B]/70 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-[#78350F]">
                할 일을 끝내거나 별 상점에서 뽑기권을 받아보세요!
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={onGoToTodos}
                  className="px-2.5 py-1 rounded-xl bg-white border border-[#E5C98E] text-[11px] font-extrabold text-[#78350F]"
                >
                  할 일 가기
                </button>
                <button
                  type="button"
                  onClick={onGoToShop}
                  className="px-2.5 py-1 rounded-xl bg-[#DC2626] text-[#FEF08A] text-[11px] font-extrabold flex items-center gap-1"
                >
                  <Gift className="w-3 h-3" />
                  뽑기권 교환
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 5. 진짜 뜯는 50칸 종이 격자판 (5열 × 10행) */}
        <div className="px-2.5 pb-3 pt-1 bg-[#B91C1C]">
          <div className="rounded-2xl bg-[#FEF3C7] border-[3px] border-[#FACC15] p-2 shadow-inner">
            <div className="rounded-xl border-2 border-dashed border-[#D97706]/60 bg-[#FDE68A]/50 p-2">
              <div className="grid grid-cols-5 gap-1.5">
                {board.slots.map((slot) => {
                  const isOpened = slot.openedAt !== null;
                  const isPeeling = peelingIndex === slot.index;
                  const rs = RANK_STYLES[slot.rank];
                  const watermark =
                    slot.index % 7 === 0
                      ? character.emoji
                      : SLOT_WATERMARKS[slot.index % SLOT_WATERMARKS.length];

                  if (isOpened) {
                    return (
                      <div
                        key={slot.index}
                        className="gacha-punched-hole aspect-square rounded-xl border-2 flex flex-col items-center justify-center p-0.5 select-none"
                        style={{
                          backgroundColor: rs.bg,
                          borderColor: rs.border,
                          color: rs.text,
                        }}
                      >
                        <span
                          className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full leading-none"
                          style={{ backgroundColor: rs.stampBg }}
                        >
                          {slot.rank}등
                        </span>
                        <span className="text-[11px] font-extrabold mt-0.5 leading-none">
                          ⭐{slot.stars}
                          {slot.bonusDraw ? '+🎟️' : ''}
                        </span>
                        {slot.openedDate && (
                          <span className="text-[9px] font-semibold opacity-70 mt-0.5 leading-none">
                            {formatShortDate(slot.openedDate)}
                          </span>
                        )}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={slot.index}
                      type="button"
                      disabled={!canDraw}
                      onClick={() => handleSlotTap(slot)}
                      className={`gacha-paper-slot gacha-peel-corner aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden transition-all select-none ${
                        isPeeling ? 'animate-slot-peel' : ''
                      } ${
                        canDraw
                          ? 'bg-[#FFFDF5] border-[#D97706] shadow-[0_3px_0_#C27816] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                          : 'bg-[#FFF9E6] border-[#DDB877] opacity-90 cursor-default'
                      }`}
                    >
                      <span className="text-[10px] leading-none opacity-45 mb-0.5">
                        {watermark}
                      </span>
                      <span
                        className={`font-display text-lg leading-none ${
                          canDraw ? 'text-[#991B1B]' : 'text-[#8C6D46]'
                        }`}
                      >
                        {String(slot.index).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 하단 완구점 줄무늬 마감 */}
        <div className="h-2.5 toy-shop-stripes border-t-2 border-[#991B1B]" />
      </section>

      {/* 뽑기 결과 축하 팝업 */}
      {resultSlot && resultStyle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
          onClick={() => setResultSlot(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#FFFBF2] border-[4px] p-6 text-center shadow-2xl animate-pop-in relative overflow-hidden"
            style={{ borderColor: resultStyle.border }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inline-block px-3 py-1 rounded-full bg-[#F5EDE0] text-xs font-extrabold text-[#786B5A] mb-3">
              {String(resultSlot.index).padStart(2, '0')}번 종이를 뜯었어요!
            </div>

            <div
              className="w-24 h-24 mx-auto rounded-3xl border-[3px] flex items-center justify-center text-5xl mb-3 shadow-md"
              style={{
                backgroundColor: resultStyle.bg,
                borderColor: resultStyle.border,
              }}
            >
              {resultStyle.medal}
            </div>

            <h3 className="font-display text-3xl mb-2" style={{ color: resultStyle.text }}>
              {resultStyle.headline}
            </h3>

            <div className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-display text-2xl mb-3">
              <Star className="w-6 h-6 fill-amber-400 text-amber-500" />별 +{resultSlot.stars}개 획득!
            </div>

            {resultSlot.bonusDraw && (
              <div className="mb-4 rounded-2xl bg-purple-100 border-2 border-purple-300 px-4 py-3 text-purple-900">
                <p className="font-display text-lg flex items-center justify-center gap-1.5">
                  <Ticket className="w-5 h-5 text-purple-700" />
                  보너스! 뽑기 한 번 더!
                </p>
                <p className="text-xs font-semibold text-purple-700 mt-0.5">
                  4등 특별 보상으로 뽑기권 1장이 바로 충전되었어요!
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setResultSlot(null)}
              className="tactile-btn w-full rounded-2xl py-3.5 font-display text-xl text-white"
              style={{
                backgroundColor: resultSlot.bonusDraw ? '#9333EA' : palette.accent,
                boxShadow: `0 4px 0 ${resultSlot.bonusDraw ? '#6B21A8' : palette.accentDark}`,
              }}
            >
              {resultSlot.bonusDraw && stats.remainingSlots > 0
                ? '바로 한 번 더 뽑기! 🎟️'
                : '좋아요! 별 받기 ⭐'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
