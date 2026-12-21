import React, { useState } from 'react';
import { Gift, History, Sparkles, Star, Ticket } from 'lucide-react';
import { ActivityLog, RewardItem } from '../types';
import { ThemePalette } from '../lib/defaults';
import { formatShortDate } from '../lib/date';
import { PinModal } from './PinModal';

interface ShopViewProps {
  stars: number;
  drawTickets: number;
  remainingBoardSlots: number;
  rewards: RewardItem[];
  logs: ActivityLog[];
  parentPin: string;
  palette: ThemePalette;
  onRedeemReward: (reward: RewardItem) => void;
  onGoToGacha: () => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  stars,
  drawTickets,
  remainingBoardSlots,
  rewards,
  logs,
  parentPin,
  palette,
  onRedeemReward,
  onGoToGacha,
}) => {
  const [selectedReward, setSelectedReward] = useState<RewardItem | null>(null);
  const [redeemedSuccess, setRedeemedSuccess] = useState<RewardItem | null>(null);

  const activeRewards = rewards.filter((r) => r.active);

  const handlePinSuccess = () => {
    if (!selectedReward) return;
    const reward = selectedReward;
    setSelectedReward(null);
    onRedeemReward(reward);
    setRedeemedSuccess(reward);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* 내 별 지갑 카드 */}
      <section className="tactile-card rounded-3xl p-4 bg-gradient-to-br from-[#FFFDF7] to-[#FFF4D9]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#8A7657]">지금 모은 나의 별</p>
            <div className="flex items-center gap-2 mt-1">
              <Star className="w-8 h-8 fill-amber-400 text-amber-500" />
              <span className="font-display text-4xl text-[#2B2620]">{stars}</span>
              <span className="font-display text-xl text-[#7B6950]">개</span>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/90 border border-[#ECD8B4] text-xs font-bold text-[#6E5B3E]">
              <Ticket className="w-4 h-4 text-purple-600" />
              뽑기권 {drawTickets}장
            </div>
            <p className="text-[11px] text-[#8E7C61] mt-1.5">
              교환 시 부모님 확인이 필요해요
            </p>
          </div>
        </div>
      </section>

      {/* 상품 목록 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-xl text-[#2B2620] flex items-center gap-1.5">
            <Gift className="w-5 h-5 text-amber-600" />
            별 교환 상품
          </h2>
          <span className="text-xs font-semibold text-[#8A7D6D]">
            부모 설정에서 직접 추가·수정
          </span>
        </div>

        {activeRewards.length === 0 ? (
          <div className="tactile-card rounded-3xl p-6 text-center text-sm text-[#8A7D6D]">
            등록된 상품이 없어요. 우측 상단 부모 설정에서 상품을 추가해 주세요!
          </div>
        ) : (
          activeRewards.map((reward) => {
            const affordable = stars >= reward.cost;
            const isExtraDraw = reward.effect === 'extra_draw';
            const boardFullBlocked = isExtraDraw && remainingBoardSlots <= 0;
            const canBuy = affordable && !boardFullBlocked;
            const pct = Math.min(100, Math.round((stars / Math.max(1, reward.cost)) * 100));

            return (
              <div
                key={reward.id}
                className={`tactile-card rounded-3xl p-4 transition-all ${
                  isExtraDraw ? 'border-purple-200 bg-[#FDFBFF]' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-13 h-13 rounded-2xl flex items-center justify-center text-3xl shrink-0 border ${
                      isExtraDraw
                        ? 'bg-purple-100 border-purple-200'
                        : 'bg-[#FFF8EB] border-[#F0E1C6]'
                    }`}
                  >
                    {reward.emoji}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-bold text-base text-[#2B2620]">{reward.title}</h3>
                      {isExtraDraw && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
                          뽑기권 +1 즉시 지급
                        </span>
                      )}
                    </div>
                    {reward.description && (
                      <p className="text-xs text-[#7C7164] mt-0.5 leading-relaxed">
                        {reward.description}
                      </p>
                    )}

                    {/* 필요 별 & 진행률 */}
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                        {reward.cost}개
                      </div>

                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => setSelectedReward(reward)}
                        className="tactile-btn px-4 py-2 rounded-xl text-sm font-display transition-all disabled:cursor-not-allowed"
                        style={
                          canBuy
                            ? {
                                backgroundColor: isExtraDraw ? '#9333EA' : palette.accent,
                                color: '#FFFFFF',
                                boxShadow: `0 3px 0 ${isExtraDraw ? '#6B21A8' : palette.accentDark}`,
                              }
                            : {
                                backgroundColor: '#EFE7DA',
                                color: '#998E7E',
                              }
                        }
                      >
                        {boardFullBlocked
                          ? '이달 판 완판'
                          : affordable
                            ? '교환하기'
                            : `⭐ ${reward.cost - stars}개 더 필요`}
                      </button>
                    </div>

                    {!affordable && (
                      <div className="mt-2 h-2 rounded-full bg-[#F3EAD9] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isExtraDraw ? '#A855F7' : palette.accent,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* 최근 별 & 뽑기 기록 */}
      <section className="tactile-card rounded-3xl p-4">
        <h3 className="font-display text-lg text-[#2B2620] flex items-center gap-1.5 mb-3">
          <History className="w-4 h-4 text-[#7C7164]" />
          최근 별 기록
        </h3>
        {logs.length === 0 ? (
          <p className="text-xs text-[#8D8070] text-center py-4">
            아직 기록이 없어요. 오늘 미션을 완료하고 첫 별을 모아보세요!
          </p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
            {logs.slice(0, 20).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFFDF8] border border-[#F0E6D6] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#2B2620] truncate">{log.title}</p>
                  <p className="text-[11px] text-[#8E8272]">
                    {formatShortDate(log.date)}
                    {log.detail ? ` · ${log.detail}` : ''}
                  </p>
                </div>
                {log.starDelta !== 0 && (
                  <span
                    className={`text-xs font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                      log.starDelta > 0
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {log.starDelta > 0 ? `+⭐${log.starDelta}` : `-⭐${Math.abs(log.starDelta)}`}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 교환용 부모 PIN 모달 */}
      <PinModal
        open={selectedReward !== null}
        title="상품 교환 확인"
        subtitle={
          selectedReward
            ? `「${selectedReward.title}」(⭐${selectedReward.cost}개)을(를) 교환할까요?`
            : ''
        }
        expectedPin={parentPin}
        onClose={() => setSelectedReward(null)}
        onSuccess={handlePinSuccess}
      />

      {/* 교환 완료 축하 팝업 */}
      {redeemedSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
          onClick={() => setRedeemedSuccess(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#FFFBF2] border-2 border-[#EFE5D3] p-6 text-center shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-4xl mb-3">
              {redeemedSuccess.emoji}
            </div>
            <h3 className="font-display text-2xl text-[#2B2620] mb-1">교환 완료! 🎉</h3>
            <p className="text-sm font-bold text-[#5E5448] mb-2">
              「{redeemedSuccess.title}」
            </p>
            <p className="text-xs text-[#857867] mb-5">
              {redeemedSuccess.effect === 'extra_draw'
                ? '뽑기권 1장이 충전되었어요! 지금 바로 뽑기판으로 가볼까요?'
                : `별 ${redeemedSuccess.cost}개를 사용해 상품을 교환했어요.`}
            </p>

            {redeemedSuccess.effect === 'extra_draw' ? (
              <button
                type="button"
                onClick={() => {
                  setRedeemedSuccess(null);
                  onGoToGacha();
                }}
                className="tactile-btn w-full rounded-2xl py-3.5 font-display text-lg text-white bg-purple-600 shadow-[0_4px_0_#6B21A8] flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-5 h-5" />
                뽑기판으로 바로 가기!
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRedeemedSuccess(null)}
                className="tactile-btn w-full rounded-2xl py-3.5 font-display text-lg text-white"
                style={{
                  backgroundColor: palette.accent,
                  boxShadow: `0 4px 0 ${palette.accentDark}`,
                }}
              >
                확인
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
