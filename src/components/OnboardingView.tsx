import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Gift, Sparkles } from 'lucide-react';
import { ChildProfile, SharedTemplatePayload, ThemeId } from '../types';
import { THEMES } from '../lib/defaults';
import { CHARACTERS, CharacterSoundId } from '../lib/characters';
import { decodeSharedTemplate } from '../lib/storage';
import { playCharacterSound } from '../lib/sound';

interface OnboardingViewProps {
  initialPreset?: SharedTemplatePayload | null;
  canCancel?: boolean;
  onCancel?: () => void;
  onComplete: (
    profile: Omit<ChildProfile, 'id'>,
    parentPin: string,
    template?: SharedTemplatePayload | null,
  ) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  initialPreset = null,
  canCancel = false,
  onCancel,
  onComplete,
}) => {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState(1);
  const [characterId, setCharacterId] = useState<CharacterSoundId>('dino');
  const [animKey, setAnimKey] = useState(0);
  const [theme, setTheme] = useState<ThemeId>('coral');
  const [pin, setPin] = useState('1234');
  const [showImport, setShowImport] = useState(false);
  const [templateCode, setTemplateCode] = useState('');
  const [error, setError] = useState('');

  const selectedChar = CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0];
  const palette = THEMES[theme];

  const handlePickChar = (id: CharacterSoundId) => {
    setCharacterId(id);
    setAnimKey((k) => k + 1);
    playCharacterSound(true, id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('아이 이름(또는 애칭)을 입력해 주세요!');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError('부모님 비밀번호는 숫자 4자리로 입력해 주세요!');
      return;
    }

    let parsedTemplate: SharedTemplatePayload | null = initialPreset;
    if (templateCode.trim()) {
      parsedTemplate = decodeSharedTemplate(templateCode);
      if (!parsedTemplate) {
        setError('붙여넣은 설정 코드가 올바르지 않아요. 비워두거나 다시 복사해 주세요.');
        return;
      }
    }

    onComplete(
      {
        name: trimmedName,
        grade,
        avatar: selectedChar.emoji,
        characterId: selectedChar.id,
        theme,
      },
      pin,
      parsedTemplate,
    );
  };

  return (
    <div className="min-h-dvh bg-[#FFFBF2] px-4 py-6 flex items-center justify-center">
      <div className="w-full max-w-md">
        {canCancel && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mb-3 inline-flex items-center gap-1 text-xs font-bold text-[#7A6E5F] hover:text-[#2B2620]"
          >
            <ArrowLeft className="w-4 h-4" />
            돌아가기
          </button>
        )}

        <div className="text-center mb-5">
          <button
            type="button"
            onClick={() => handlePickChar(selectedChar.id)}
            className="w-20 h-20 mx-auto rounded-3xl flex items-center justify-center text-5xl mb-3 border-[3px] shadow-sm cursor-pointer active:scale-95 transition-transform"
            style={{
              backgroundColor: selectedChar.accentBg,
              borderColor: selectedChar.accentBorder,
            }}
            title="캐릭터를 눌러보세요!"
          >
            <span
              key={`${selectedChar.id}-${animKey}`}
              className={animKey > 0 ? selectedChar.animationClass : ''}
            >
              {selectedChar.emoji}
            </span>
          </button>
          <h1 className="font-display text-3xl text-[#2B2620] tracking-tight">별별뽑기 시작하기</h1>
          <p className="text-sm text-[#786D5F] mt-1">
            아이 이름과 캐릭터를 정하면 나만의 50칸 뽑기판이 열려요!
          </p>
        </div>

        {/* 공유 링크(?preset=...)로 들어왔을 때 안내 배너 */}
        {initialPreset && (
          <div className="mb-4 rounded-2xl bg-purple-50 border-2 border-purple-200 px-4 py-3 flex items-center gap-2.5">
            <Gift className="w-5 h-5 text-purple-600 shrink-0" />
            <div className="text-xs text-purple-900">
              <p className="font-extrabold">공유받은 할 일 · 상품 · 뽑기판 설정이 적용됐어요!</p>
              <p className="text-purple-700 mt-0.5">
                아이 이름과 캐릭터만 고르면 바로 시작할 수 있어요.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="tactile-card rounded-3xl p-5 space-y-5">
          {/* 이름 & 학년 */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-[#6E6254] mb-1.5">
                아이 이름 (애칭)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="예: 대겸이, 민겸이"
                maxLength={12}
                className="w-full rounded-2xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3.5 py-2.5 text-base font-semibold outline-none focus:border-[#D9B68C]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6E6254] mb-1.5">학년</label>
              <select
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value))}
                className="w-full rounded-2xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3 py-2.5 text-base font-semibold outline-none focus:border-[#D9B68C]"
              >
                {[1, 2, 3, 4, 5, 6].map((g) => (
                  <option key={g} value={g}>
                    초{g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 캐릭터 선택 (12종 — 누르면 움직임 & 소리 미리보기!) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-[#6E6254]">
                내 캐릭터 (누르면 움직여요!)
              </label>
              <span className="text-[11px] font-bold text-[#8E8170]">{selectedChar.name}</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {CHARACTERS.map((char) => {
                const selected = characterId === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => handlePickChar(char.id)}
                    className="h-11 rounded-2xl text-2xl flex items-center justify-center border-2 transition-transform active:scale-95"
                    style={
                      selected
                        ? {
                            backgroundColor: char.accentBg,
                            borderColor: char.accentBorder,
                          }
                        : {
                            backgroundColor: '#FFFDF8',
                            borderColor: '#EFE5D3',
                          }
                    }
                    title={char.name}
                  >
                    {char.emoji}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 테마 색상 */}
          <div>
            <label className="block text-xs font-bold text-[#6E6254] mb-1.5">좋아하는 색깔</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(THEMES) as ThemeId[]).map((tid) => {
                const t = THEMES[tid];
                const selected = theme === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setTheme(tid)}
                    className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 border-2 text-sm font-bold transition-all"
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
                            color: '#5E5448',
                          }
                    }
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: t.accent }}
                    />
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 부모님 PIN */}
          <div>
            <label className="block text-xs font-bold text-[#6E6254] mb-1">
              부모님 확인 비밀번호 (숫자 4자리)
            </label>
            <p className="text-[11px] text-[#8E8273] mb-1.5">
              할 일 완료 승인, 상품 교환, 설정 변경 시 사용해요.
            </p>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="1234"
              className="w-full rounded-2xl border-2 border-[#EFE5D3] bg-[#FFFDF8] px-3.5 py-2.5 text-lg font-bold tracking-[0.4em] text-center outline-none focus:border-[#D9B68C]"
            />
          </div>

          {/* 설정 코드 붙여넣기 (선택) */}
          {!initialPreset && (
            <div className="pt-1 border-t border-dashed border-[#EFE5D3]">
              <button
                type="button"
                onClick={() => setShowImport((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-semibold text-[#7A6F60] py-1"
              >
                <span>다른 폰에서 복사한 설정 코드가 있나요? (선택)</span>
                {showImport ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showImport && (
                <textarea
                  rows={3}
                  value={templateCode}
                  onChange={(e) => setTemplateCode(e.target.value)}
                  placeholder="부모 설정에서 복사한 코드를 붙여넣으면 할 일·상품·뽑기판 규칙이 그대로 적용돼요"
                  className="mt-2 w-full rounded-2xl border-2 border-[#EFE5D3] bg-[#FFFDF8] p-2.5 text-xs font-mono outline-none focus:border-[#D9B68C]"
                />
              )}
            </div>
          )}

          {error && (
            <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="tactile-btn w-full rounded-2xl py-3.5 font-display text-xl text-white flex items-center justify-center gap-2"
            style={{
              backgroundColor: palette.accent,
              boxShadow: `0 4px 0 ${palette.accentDark}`,
            }}
          >
            <Sparkles className="w-5 h-5" />
            별별뽑기 시작하기!
          </button>
        </form>
      </div>
    </div>
  );
};
