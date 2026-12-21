import React, { useEffect, useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';

interface PinModalProps {
  open: boolean;
  title?: string;
  subtitle?: string;
  expectedPin: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  open,
  title = '부모님 확인',
  subtitle = '4자리 비밀번호(PIN)를 입력해 주세요',
  expectedPin,
  onSuccess,
  onClose,
}) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (open) {
      setDigits('');
      setError(false);
    }
  }, [open]);

  const handleDigit = (d: string) => {
    if (digits.length >= 4) return;
    const next = digits + d;
    setDigits(next);
    setError(false);

    if (next.length === 4) {
      if (next === expectedPin) {
        setTimeout(() => {
          setDigits('');
          onSuccess();
        }, 120);
      } else {
        setError(true);
        setTimeout(() => {
          setDigits('');
        }, 420);
      }
    }
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-[#FFFBF2] border-2 border-[#EFE5D3] p-6 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl text-[#2B2620]">{title}</h3>
              <p className="text-xs text-[#7C7164]">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#7C7164] hover:bg-[#F3E9D8]"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PIN 점 표시 */}
        <div className="flex justify-center gap-4 my-5">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-150 ${
                  error
                    ? 'bg-red-500 scale-110'
                    : filled
                      ? 'bg-[#2B2620] scale-110'
                      : 'bg-[#E5DAC7]'
                }`}
              />
            );
          })}
        </div>

        <div className="h-5 text-center mb-3">
          {error && (
            <p className="text-xs font-semibold text-red-600">
              비밀번호가 맞지 않아요. 다시 입력해 주세요!
            </p>
          )}
        </div>

        {/* 숫자 키패드 */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              className="tactile-btn h-13 rounded-2xl bg-white border-2 border-[#EFE5D3] shadow-[0_2px_0_#E6D8C2] text-xl font-bold text-[#2B2620] hover:bg-[#FFF7E8]"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={onClose}
            className="tactile-btn h-13 rounded-2xl bg-[#F5EDE0] text-sm font-semibold text-[#6F6558]"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="tactile-btn h-13 rounded-2xl bg-white border-2 border-[#EFE5D3] shadow-[0_2px_0_#E6D8C2] text-xl font-bold text-[#2B2620] hover:bg-[#FFF7E8]"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="tactile-btn h-13 rounded-2xl bg-[#F5EDE0] flex items-center justify-center text-[#5C5347]"
            aria-label="지우기"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
