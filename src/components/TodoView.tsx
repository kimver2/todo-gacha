import React, { useState } from 'react';
import { Check, CheckCircle2, RotateCcw, ShieldCheck, Sparkles, Ticket, X } from 'lucide-react';
import { ActivityLog, TodoItem } from '../types';
import { ThemePalette } from '../lib/defaults';
import { formatKoreanDate } from '../lib/date';
import { PinModal } from './PinModal';

interface TodoViewProps {
  todayDate: string;
  todos: TodoItem[];
  checkedIds: string[];
  ticketGranted: boolean;
  drawTickets: number;
  parentPin: string;
  recentLogs: ActivityLog[];
  palette: ThemePalette;
  onToggleTodo: (id: string) => void;
  onParentUpdateChecks: (nextCheckedIds: string[]) => void;
  onParentApprove: () => void;
  onGoToGacha: () => void;
}

export const TodoView: React.FC<TodoViewProps> = ({
  todayDate,
  todos,
  checkedIds,
  ticketGranted,
  drawTickets,
  parentPin,
  recentLogs,
  palette,
  onToggleTodo,
  onParentUpdateChecks,
  onParentApprove,
  onGoToGacha,
}) => {
  const [pinOpen, setPinOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewChecked, setReviewChecked] = useState<string[]>([]);

  const totalCount = todos.length;
  const doneCount = todos.filter((t) => checkedIds.includes(t.id)).length;
  const allChecked = totalCount > 0 && doneCount === totalCount;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const openParentReview = () => {
    setReviewChecked([...checkedIds]);
    setReviewOpen(true);
  };

  const toggleReviewItem = (id: string) => {
    setReviewChecked((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const reviewAllOk = totalCount > 0 && todos.every((t) => reviewChecked.includes(t.id));

  const handleConfirmReview = () => {
    if (reviewAllOk) {
      setReviewOpen(false);
      onParentApprove();
    } else {
      onParentUpdateChecks(reviewChecked);
      setReviewOpen(false);
    }
  };

  const lastApproveLog = recentLogs.find((l) => l.type === 'approve');

  return (
    <div className="space-y-4 pb-6">
      {/* 오늘 진행률 요약 카드 */}
      <section className="tactile-card rounded-3xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-xs font-bold text-[#8A7D6D]">{formatKoreanDate(todayDate)}</span>
            <h2 className="font-display text-2xl text-[#2B2620] leading-tight">오늘의 미션</h2>
          </div>
          <div
            className="px-3.5 py-1.5 rounded-2xl font-display text-lg border"
            style={{
              backgroundColor: palette.accentSoft,
              borderColor: palette.accentBorder,
              color: palette.accentDark,
            }}
          >
            {doneCount} / {totalCount}
          </div>
        </div>

        {/* 진행률 바 */}
        <div className="h-3.5 w-full rounded-full bg-[#F3EAD9] overflow-hidden p-0.5">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: ticketGranted ? '#16A34A' : palette.accent,
            }}
          />
        </div>

        <p className="mt-2.5 text-xs font-semibold text-[#6F6457]">
          {ticketGranted
            ? '🎉 오늘 부모님 확인 완료! 뽑기권을 이미 받았어요.'
            : allChecked
              ? '✨ 모든 할 일을 다 끝냈어요! 부모님께 확인을 받아보세요.'
              : totalCount === 0
                ? '등록된 할 일이 없어요. 우측 상단 부모 설정에서 추가해 주세요.'
                : `앞으로 ${totalCount - doneCount}개만 더 하면 뽑기판이 열려요! (다시 누르면 체크 해제)`}
        </p>

        {/* 뽑기권 보유 시 바로가기 버튼 */}
        {drawTickets > 0 && (
          <button
            type="button"
            onClick={onGoToGacha}
            className="tactile-btn mt-3 w-full rounded-2xl py-3 px-4 font-display text-lg text-white flex items-center justify-center gap-2"
            style={{
              backgroundColor: palette.accent,
              boxShadow: `0 4px 0 ${palette.accentDark}`,
            }}
          >
            <Ticket className="w-5 h-5" />
            뽑기판 열기! (남은 뽑기권 {drawTickets}장)
          </button>
        )}
      </section>

      {/* 할 일 목록 — 완료 후에도 언제든 다시 누르면 해제 가능 */}
      <section className="space-y-2.5">
        {todos.map((todo) => {
          const checked = checkedIds.includes(todo.id);
          return (
            <button
              key={todo.id}
              type="button"
              onClick={() => onToggleTodo(todo.id)}
              className={`tactile-btn w-full text-left rounded-2xl p-3.5 border-2 flex items-center gap-3.5 transition-all cursor-pointer ${
                checked
                  ? 'bg-[#F3FBF5] border-[#A7DFB9] shadow-[0_2px_0_#C2E9CE]'
                  : 'bg-white border-[#EFE5D3] shadow-[0_3px_0_#E8DAC3]'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border ${
                  checked ? 'bg-white border-[#C5E9D0]' : 'bg-[#FFF9EE] border-[#F0E3CC]'
                }`}
              >
                {todo.emoji}
              </div>

              <div className="flex-1 min-w-0">
                <p
                  className={`text-base font-bold leading-snug break-keep ${
                    checked ? 'line-through text-[#5B8267]' : 'text-[#2B2620]'
                  }`}
                >
                  {todo.title}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {todo.schedule !== 'daily' && (
                    <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F5EDE0] text-[#7A6F60]">
                      {todo.schedule === 'weekdays' ? '평일 미션' : '주말 미션'}
                    </span>
                  )}
                  {checked && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700/80">
                      <RotateCcw className="w-2.5 h-2.5" />
                      다시 누르면 해제
                    </span>
                  )}
                </div>
              </div>

              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                  checked
                    ? 'bg-emerald-500 border-emerald-600 text-white scale-105'
                    : 'bg-[#FFFDF8] border-[#DFD2BC] text-transparent'
                }`}
              >
                <Check className="w-5 h-5 stroke-[3]" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 하단 부모님 확인받기 버튼 */}
      {!ticketGranted && totalCount > 0 && (
        <div className="pt-1">
          <button
            type="button"
            disabled={!allChecked}
            onClick={() => setPinOpen(true)}
            className="tactile-btn w-full rounded-2xl py-4 font-display text-xl flex items-center justify-center gap-2 transition-all disabled:cursor-not-allowed"
            style={
              allChecked
                ? {
                    backgroundColor: palette.accent,
                    color: '#FFFFFF',
                    boxShadow: `0 4px 0 ${palette.accentDark}`,
                  }
                : {
                    backgroundColor: '#EDE4D5',
                    color: '#9A8E7D',
                    boxShadow: '0 3px 0 #DFD3BF',
                  }
            }
          >
            <Sparkles className="w-5 h-5" />
            {allChecked
              ? '다 했어요! 부모님 확인받기'
              : `할 일 ${totalCount - doneCount}개 더 완료해 주세요`}
          </button>
        </div>
      )}

      {/* 이미 오늘 뽑기권까지 받은 경우 */}
      {ticketGranted && drawTickets === 0 && (
        <div className="rounded-3xl bg-emerald-50 border-2 border-emerald-200 p-4 flex items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <p className="font-display text-lg text-emerald-900">오늘 미션 &amp; 뽑기 완료!</p>
            <p className="text-xs text-emerald-700">
              내일도 할 일을 완료하고 뽑기판에 도전해 봐요. 별이 모이면 상점에서 뽑기권을 살 수도 있어요!
            </p>
          </div>
        </div>
      )}

      {/* 부모 PIN 모달 */}
      <PinModal
        open={pinOpen}
        title="부모님 확인"
        subtitle="할 일이 모두 완료되었는지 확인해 주세요"
        expectedPin={parentPin}
        onClose={() => setPinOpen(false)}
        onSuccess={() => {
          setPinOpen(false);
          openParentReview();
        }}
      />

      {/* 부모 최종 검토 모달 */}
      {reviewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-3"
          onClick={() => setReviewOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[86dvh] flex flex-col rounded-3xl bg-[#FFFBF2] border-2 border-[#EFE5D3] p-5 shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl text-[#2B2620]">부모님 최종 확인</h3>
                  <p className="text-xs text-[#7C7164]">
                    {formatKoreanDate(todayDate)} · 덜 된 항목은 터치해서 해제하세요
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                className="p-2 rounded-xl text-[#7C7164] hover:bg-[#F3E9D8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {lastApproveLog && (
              <div className="mb-3 rounded-xl bg-[#F5EDE0] px-3 py-2 text-[11px] text-[#6D6255]">
                최근 승인 기록: <span className="font-bold">{lastApproveLog.date}</span> ({lastApproveLog.title})
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 mb-4">
              {todos.map((todo) => {
                const ok = reviewChecked.includes(todo.id);
                return (
                  <button
                    key={todo.id}
                    type="button"
                    onClick={() => toggleReviewItem(todo.id)}
                    className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 border-2 text-left transition-all ${
                      ok ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <span className="text-xl">{todo.emoji}</span>
                    <span className="flex-1 text-sm font-bold text-[#2B2620]">{todo.title}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        ok ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                      }`}
                    >
                      {ok ? '확인 완료' : '다시 하기'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleConfirmReview}
              className="tactile-btn w-full rounded-2xl py-3.5 font-display text-lg text-white"
              style={
                reviewAllOk
                  ? {
                      backgroundColor: '#16A34A',
                      boxShadow: '0 4px 0 #15803D',
                    }
                  : {
                      backgroundColor: '#EA580C',
                      boxShadow: '0 4px 0 #C2410C',
                    }
              }
            >
              {reviewAllOk
                ? '모두 완료! 뽑기권 1장 주기 🎟️'
                : '체크 해제된 항목 다시 하게 하기'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
