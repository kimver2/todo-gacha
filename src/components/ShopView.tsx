import React, { useState } from 'react';
import {
  Check,
  Gift,
  History,
  PlusCircle,
  RotateCcw,
  Sparkles,
  Star,
  Ticket,
  X,
} from 'lucide-react';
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
  onRefundRedeem: (logId: string) => { ok: boolean; message: string; refundedStars?: number };
  onGiveBonusStars: (amount: number, reason: string) => void;
  onGoToGacha: () => void;
}

const BONUS_PRESETS = [1, 3, 5, 10];

export const ShopView: React.FC<ShopViewProps> = ({
  stars,
  drawTickets,
  remainingBoardSlots,
  rewards,
  logs,
  parentPin,
  palette,
  onRedeemReward,
  onRefundRedeem,
  onGiveBonusStars,
  onGoToGacha,
}) => {
  const [selectedReward, setSelectedReward] = useState<RewardItem | null>(null);
  const [redeemedSuccess, setRedeemedSuccess] = useState<RewardItem | null>(null);

  // 환불 흐름
  const [refundTargetLog, setRefundTargetLog] = useState<ActivityLog | null>(null);

  // 보너스 별 지급 흐름 (PIN → 지급 모달)
  const [bonusPinOpen, setBonusPinOpen] = useState(false);
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [bonusAmount, setBonusAmount] = useState(3);
  const [bonusReason, setBonusReason] = useState('');

  // 알림 토스트
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const activeRewards = rewards.filter((r) => r.active);

  const showFeedback = (ok: boolean, message: string) => {
    setFeedback({ ok, message });
    setTimeout(() => setFeedback(null), 2800);
  };

  const handleRedeemPinSuccess = () => {
    if (!selectedReward) return;
    const reward = selectedReward;
    setSelectedReward(null);
    onRedeemReward(reward);
    setRedeemedSuccess(reward);
  };

  const handleRefundPinSuccess = () => {
    if (!refundTargetLog) return;
    const log = refundTargetLog;
    setRefundTargetLog(null);
    const res = onRefundRedeem(log.id);
    showFeedback(res.ok, res.message);
  };

  const handleBonusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Math.max(1, Math.floor(Number(bonusAmount) || 1));
    onGiveBonusStars(amount, bonusReason);
    setBonusModalOpen(false);
    setBonusReason('');
    setBonusAmount(3);
    showFeedback(true, `보너스 별 ⭐${amount}개를 선물했어요!`);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* 토스트 알림 */}
      {feedback && (
        <div
          className={`fixed bottom-22 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl text-xs font-bold shadow-xl flex items-center gap-1.5 animate-pop-in max-w-[90vw] ${
            feedback.ok ? 'bg-[#2B2620] text-white' : 'bg-rose-600 text-white'
          }`}
        >
          {feedback.ok ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : null}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* 내 별 지갑 카드 */}
      <section className="tactile-card rounded-3xl p-4 bg-gradient-to-br from-[#FFFDF7] to-[#FFF4D9]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#8A7657]">지금 모은 나의 별</p>
            <div className="flex items-center gap-2 mt-1">
              <Star className="w-8 h-8 fill-amber-400 text-amber-500" />
              <span className="font-display text-4xl text-[#2B2620]">{stars}</span>
              <span className="font-display text-xl text-[#7B6950]">개</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/90 border border-[#ECD8B4] text-xs font-bold text-[#6E5B3E]">
              <Ticket className="w-4 h-4 text-purple-600" />
              뽑기권 {drawTickets}장
            </div>
            <button
              type="button"
              onClick={() => setBonusPinOpen(true)}
              className="tactile-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold shadow-[0_2px_0_#B45309]"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              부모 보너스 별
            </button>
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
            교환 시 부모님 확인 필요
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

      {/* 최근 별 & 교환 기록 (교환 상품 환불 지원) */}
      <section className="tactile-card rounded-3xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-lg text-[#2B2620] flex items-center gap-1.5">
            <History className="w-4 h-4 text-[#7C7164]" />
            최근 별 · 교환 기록
          </h3>
          <span className="text-[11px] font-semibold text-[#8A7D6D]">
            교환 내역 환불 가능
          </span>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-[#8D8070] text-center py-4">
            아직 기록이 없어요. 오늘 미션을 완료하고 첫 별을 모아보세요!
          </p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
            {logs.slice(0, 25).map((log) => {
              const isRedeem = log.type === 'redeem';
              const isRefunded = Boolean(log.refundedAt);
              return (
                <div
                  key={log.id}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 ${
                    isRefunded
                      ? 'bg-[#F8F4EC] border-[#EAE0CE] opacity-70'
                      : 'bg-[#FFFDF8] border-[#F0E6D6]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p
                        className={`text-xs font-bold truncate ${
                          isRefunded ? 'line-through text-[#8E8272]' : 'text-[#2B2620]'
                        }`}
                      >
                        {log.title}
                      </p>
                      {isRefunded && (
                        <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-600 shrink-0">
                          환불됨
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#8E8272]">
                      {formatShortDate(log.date)}
                      {log.detail ? ` · ${log.detail}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {log.starDelta !== 0 && (
                      <span
                        className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                          log.type === 'refund'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.starDelta > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {log.starDelta > 0
                          ? `+⭐${log.starDelta}`
                          : `-⭐${Math.abs(log.starDelta)}`}
                      </span>
                    )}

                    {isRedeem && !isRefunded && (
                      <button
                        type="button"
                        onClick={() => setRefundTargetLog(log)}
                        className="tactile-btn inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-white border border-[#DFD2BC] text-[11px] font-extrabold text-[#5D5245] hover:bg-[#FAF2E4]"
                      >
                        <RotateCcw className="w-3 h-3" />
                        환불
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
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
        onSuccess={handleRedeemPinSuccess}
      />

      {/* 환불용 부모 PIN 모달 */}
      <PinModal
        open={refundTargetLog !== null}
        title="상품 환불 확인"
        subtitle={
          refundTargetLog
            ? `「${refundTargetLog.title.replace(/^상품 교환:\s*/, '')}」 환불하고 ⭐${Math.abs(refundTargetLog.starDelta)}개를 돌려줄까요?`
            : ''
        }
        expectedPin={parentPin}
        onClose={() => setRefundTargetLog(null)}
        onSuccess={handleRefundPinSuccess}
      />

      {/* 보너스 별 지급 진입 PIN 모달 */}
      <PinModal
        open={bonusPinOpen}
        title="부모님 보너스 별"
        subtitle="보너스 별을 넣어주려면 PIN을 입력하세요"
        expectedPin={parentPin}
        onClose={() => setBonusPinOpen(false)}
        onSuccess={() => {
          setBonusPinOpen(false);
          setBonusModalOpen(true);
        }}
      />

      {/* 보너스 별 지급 모달 */}
      {bonusModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-3"
          onClick={() => setBonusModalOpen(false)}
        >
          <form
            onSubmit={handleBonusSubmit}
            className="w-full max-w-sm rounded-3xl bg-[#FFFBF2] border-2 border-[#EFE5D3] p-5 shadow-2xl animate-pop-in space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-2xl text-[#2B2620]">⭐ 보너스 별 선물하기</h3>
                <p className="text-xs text-[#7C7164]">
                  칭찬할 일이 있을 때 부모님이 보너스 별을 넣어주세요!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBonusModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7C7164] hover:bg-[#F3E9D8]"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 빠른 개수 선택 */}
            <div>
              <p className="text-[11px] font-bold text-[#7A6E5F] mb-1.5">빠른 선택</p>
              <div className="grid grid-cols-4 gap-2">
                {BONUS_PRESETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setBonusAmount(n)}
                    className={`py-2 rounded-xl text-sm font-extrabold border-2 transition-all ${
                      bonusAmount === n
                        ? 'bg-amber-100 border-amber-400 text-amber-900'
                        : 'bg-white border-[#EFE5D3] text-[#5C5347]'
                    }`}
                  >
                    +⭐{n}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                  직접 입력
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={bonusAmount}
                  onChange={(e) => setBonusAmount(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-xl border-2 border-[#EFE5D3] bg-white px-3 py-2 text-sm font-bold text-center outline-none focus:border-amber-400"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] font-bold text-[#7A6E5F] mb-1">
                  칭찬 사유 (선택)
                </label>
                <input
                  type="text"
                  value={bonusReason}
                  onChange={(e) => setBonusReason(e.target.value)}
                  placeholder="예: 심부름 잘해서 보너스!"
                  className="w-full rounded-xl border-2 border-[#EFE5D3] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="tactile-btn w-full rounded-2xl py-3.5 font-display text-lg text-white bg-amber-500 shadow-[0_4px_0_#B45309] flex items-center justify-center gap-1.5"
            >
              <Star className="w-5 h-5 fill-white" />
              보너스 별 +{bonusAmount}개 주기!
            </button>
          </form>
        </div>
      )}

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
