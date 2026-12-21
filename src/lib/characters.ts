export type CharacterSoundId =
  | 'dino'
  | 'rocket'
  | 'fox'
  | 'cat'
  | 'dog'
  | 'lion'
  | 'bunny'
  | 'panda'
  | 'unicorn'
  | 'robot'
  | 'soccer'
  | 'chick';

export interface CharacterDef {
  id: CharacterSoundId;
  emoji: string;
  name: string;
  animationClass: string;
  particles: string[];
  quotes: string[];
  accentBg: string;
  accentBorder: string;
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'dino',
    emoji: '🦖',
    name: '티라노',
    animationClass: 'animate-char-stomp',
    particles: ['🔥', '🐾', '💥', '⭐'],
    quotes: ['크앙! 오늘 미션 다 깨부수자!', '쿵쾅쿵쾅! 내가 제일 멋져!'],
    accentBg: '#DCFCE7',
    accentBorder: '#4ADE80',
  },
  {
    id: 'rocket',
    emoji: '🚀',
    name: '우주 로켓',
    animationClass: 'animate-char-launch',
    particles: ['✨', '🌟', '💨', '🪐'],
    quotes: ['발사!! 별 따러 출발!', '우주 끝까지 3, 2, 1 슈웅~'],
    accentBg: '#DBEAFE',
    accentBorder: '#60A5FA',
  },
  {
    id: 'lion',
    emoji: '🦁',
    name: '용감한 사자',
    animationClass: 'animate-char-roar',
    particles: ['👑', '⚡', '🌟', '🔥'],
    quotes: ['어흥! 내가 바로 미션 왕!', '멋지게 끝내고 1등 뽑자!'],
    accentBg: '#FEF3C7',
    accentBorder: '#FBBF24',
  },
  {
    id: 'robot',
    emoji: '🤖',
    name: '변신 로봇',
    animationClass: 'animate-char-charge',
    particles: ['⚡', '⚙️', '💙', '✨'],
    quotes: ['삐빅! 미션 파워 100% 충전!', '로봇 변신 완료! 가보자고!'],
    accentBg: '#E0E7FF',
    accentBorder: '#818CF8',
  },
  {
    id: 'soccer',
    emoji: '⚽',
    name: '축구 에이스',
    animationClass: 'animate-char-spin',
    particles: ['⚽', '🏆', '🔥', '✨'],
    quotes: ['슛~ 골인! 오늘도 완벽해!', '드리블 돌파! 미션 클리어!'],
    accentBg: '#ECFCCB',
    accentBorder: '#84CC16',
  },
  {
    id: 'fox',
    emoji: '🦊',
    name: '똑똑 여우',
    animationClass: 'animate-char-hop',
    particles: ['🍂', '🧡', '✨', '⭐'],
    quotes: ['뿅! 오늘도 척척 해내자!', '1등 번호가 어디 숨었나~?'],
    accentBg: '#FFEDD5',
    accentBorder: '#FB923C',
  },
  {
    id: 'cat',
    emoji: '🐱',
    name: '귀염 냥이',
    animationClass: 'animate-char-wiggle',
    particles: ['🐾', '💗', '✨', '🎀'],
    quotes: ['야옹~ 다 하면 뽑기 타임!', '살랑살랑 오늘도 화이팅!'],
    accentBg: '#FCE7F3',
    accentBorder: '#F472B6',
  },
  {
    id: 'dog',
    emoji: '🐶',
    name: '신난 댕댕이',
    animationClass: 'animate-char-wiggle',
    particles: ['🦴', '💛', '🐾', '✨'],
    quotes: ['멍멍! 정말 잘하고 있어!', '꼬리 흔들흔들~ 최고야!'],
    accentBg: '#FEF9C3',
    accentBorder: '#FACC15',
  },
  {
    id: 'bunny',
    emoji: '🐰',
    name: '깡총 토끼',
    animationClass: 'animate-char-hop',
    particles: ['🥕', '🌸', '✨', '💖'],
    quotes: ['깡총깡총! 금방 끝내자!', '당근보다 달콤한 별 모으기!'],
    accentBg: '#FFE4E6',
    accentBorder: '#FB7185',
  },
  {
    id: 'panda',
    emoji: '🐼',
    name: '데굴 판다',
    animationClass: 'animate-char-roll',
    particles: ['🎋', '💚', '✨', '⭐'],
    quotes: ['데굴데굴~ 하나씩 차근차근!', '판다 파워로 오늘도 완료!'],
    accentBg: '#D1FAE5',
    accentBorder: '#34D399',
  },
  {
    id: 'unicorn',
    emoji: '🦄',
    name: '무지개 유니콘',
    animationClass: 'animate-char-float',
    particles: ['🌈', '💖', '⭐', '✨'],
    quotes: ['반짝반짝 행운이 올 거야!', '무지개 마법으로 1등 당첨!'],
    accentBg: '#F3E8FF',
    accentBorder: '#C084FC',
  },
  {
    id: 'chick',
    emoji: '🐣',
    name: '삐약 병아리',
    animationClass: 'animate-char-flap',
    particles: ['🐥', '🌼', '✨', '💛'],
    quotes: ['삐약삐약! 오늘도 파이팅!', '파닥파닥 별 모으러 가자!'],
    accentBg: '#FEF3C7',
    accentBorder: '#FCD34D',
  },
];

export function getCharacterById(id?: string): CharacterDef {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

export function getCharacterByEmoji(emoji?: string): CharacterDef {
  return CHARACTERS.find((c) => c.emoji === emoji) ?? CHARACTERS[0];
}
