import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { CHARACTERS, CharacterDef, CharacterSoundId } from '../lib/characters';
import { THEMES } from '../lib/defaults';
import { ThemeId } from '../types';
import { playCharacterSound } from '../lib/sound';

interface CharacterPickerModalProps {
  open: boolean;
  currentCharacterId: CharacterSoundId;
  currentTheme: ThemeId;
  soundEnabled: boolean;
  childName: string;
  onSelect: (character: CharacterDef, theme: ThemeId) => void;
  onClose: () => void;
}

export const CharacterPickerModal: React.FC<CharacterPickerModalProps> = ({
  open,
  currentCharacterId,
  currentTheme,
  soundEnabled,
  childName,
  onSelect,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<CharacterSoundId>(currentCharacterId);
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(currentTheme);
  const [animKey, setAnimKey] = useState(0);

  if (!open) return null;

  const activeChar = CHARACTERS.find((c) => c.id === selectedId) ?? CHARACTERS[0];
  const palette = THEMES[selectedTheme];

  const handlePickChar = (char: CharacterDef) => {
    setSelectedId(char.id);
    setAnimKey((k) => k + 1);
    playCharacterSound(soundEnabled, char.id);
  };

  const handleConfirm = () => {
    onSelect(activeChar, selectedTheme);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88dvh] flex flex-col rounded-3xl bg-[#FFFBF2] border-2 border-[#EFE5D3] p-5 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-display text-2xl text-[#2B2620]">
              {childName}의 캐릭터 꾸미기
            </h3>
            <p className="text-xs text-[#7C7164]">
              캐릭터를 눌러 움직임과 소리를 미리 확인해 보세요!
            </p>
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

        {/* 선택 캐릭터 미리보기 */}
        <button
          type="button"
          onClick={() => handlePickChar(activeChar)}
          className="mb-4 rounded-2xl p-4 border-2 flex items-center gap-4 text-left transition-colors"
          style={{
            backgroundColor: activeChar.accentBg,
            borderColor: activeChar.accentBorder,
          }}
        >
          <div
            key={`${activeChar.id}-${animKey}`}
            className={`w-16 h-16 rounded-2xl bg-white/85 border-2 border-white flex items-center justify-center text-4xl shrink-0 shadow-sm ${
              animKey > 0 ? activeChar.animationClass : ''
            }`}
          >
            {activeChar.emoji}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl text-[#2B2620]">{activeChar.name}</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#5C5347]">
                눌러서 체험!
              </span>
            </div>
            <p className="text-xs font-bold text-[#4A4136] mt-1">
              “{activeChar.quotes[animKey % activeChar.quotes.length]}”
            </p>
          </div>
        </button>

        {/* 캐릭터 그리드 */}
        <div className="overflow-y-auto flex-1 space-y-4 pr-0.5">
          <div>
            <p className="text-xs font-bold text-[#7A6E5F] mb-2">캐릭터 선택 (12종)</p>
            <div className="grid grid-cols-4 gap-2">
              {CHARACTERS.map((char) => {
                const isSelected = char.id === selectedId;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => handlePickChar(char)}
                    className="tactile-btn rounded-2xl py-2.5 px-1 border-2 flex flex-col items-center gap-1 transition-all"
                    style={
                      isSelected
                        ? {
                            backgroundColor: char.accentBg,
                            borderColor: char.accentBorder,
                            boxShadow: `0 3px 0 ${char.accentBorder}`,
                          }
                        : {
                            backgroundColor: '#FFFFFF',
                            borderColor: '#EFE5D3',
                          }
                    }
                  >
                    <span className="text-3xl leading-none">{char.emoji}</span>
                    <span className="text-[11px] font-bold text-[#3D352B] truncate max-w-full">
                      {char.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 테마 색상 선택 */}
          <div>
            <p className="text-xs font-bold text-[#7A6E5F] mb-2">좋아하는 테마 색깔</p>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(THEMES) as ThemeId[]).map((tid) => {
                const t = THEMES[tid];
                const isSelected = tid === selectedTheme;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setSelectedTheme(tid)}
                    className="rounded-xl py-2 px-1.5 border-2 flex flex-col items-center gap-1 text-[11px] font-bold"
                    style={
                      isSelected
                        ? {
                            backgroundColor: t.accentSoft,
                            borderColor: t.accent,
                            color: t.accentDark,
                          }
                        : {
                            backgroundColor: '#FFFFFF',
                            borderColor: '#EFE5D3',
                            color: '#6E6254',
                          }
                    }
                  >
                    <span
                      className="w-5 h-5 rounded-full"
                      style={{ backgroundColor: t.accent }}
                    />
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="tactile-btn mt-4 w-full rounded-2xl py-3.5 font-display text-xl text-white flex items-center justify-center gap-1.5"
          style={{
            backgroundColor: palette.accent,
            boxShadow: `0 4px 0 ${palette.accentDark}`,
          }}
        >
          <Sparkles className="w-5 h-5" />이 캐릭터로 바꿀래요!
        </button>
      </div>
    </div>
  );
};
