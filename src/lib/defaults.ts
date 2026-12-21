import { GachaTierConfig, RewardItem, ThemeId, TodoItem } from '../types';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  accent: string;
  accentDark: string;
  accentSoft: string;
  accentBorder: string;
  ring: string;
  badgeBg: string;
  badgeText: string;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  coral: {
    id: 'coral',
    name: '귤빛 코랄',
    accent: '#FF6B3D',
    accentDark: '#D94B1F',
    accentSoft: '#FFF0E8',
    accentBorder: '#FFD0BD',
    ring: 'focus:ring-orange-300',
    badgeBg: '#FFECE4',
    badgeText: '#C2410C',
  },
  mint: {
    id: 'mint',
    name: '민트 숲',
    accent: '#10A37F',
    accentDark: '#0B7A5E',
    accentSoft: '#E6F7F2',
    accentBorder: '#B3E5D6',
    ring: 'focus:ring-emerald-300',
    badgeBg: '#E3F6F0',
    badgeText: '#0F766E',
  },
  ocean: {
    id: 'ocean',
    name: '바다 블루',
    accent: '#2F6FED',
    accentDark: '#1E50B8',
    accentSoft: '#EAF1FF',
    accentBorder: '#BFD4FF',
    ring: 'focus:ring-blue-300',
    badgeBg: '#E8F0FF',
    badgeText: '#1D4ED8',
  },
  berry: {
    id: 'berry',
    name: '딸기 핑크',
    accent: '#E84A7F',
    accentDark: '#BE2C5E',
    accentSoft: '#FFEBF2',
    accentBorder: '#FFC2D6',
    ring: 'focus:ring-pink-300',
    badgeBg: '#FFE8F0',
    badgeText: '#BE185D',
  },
};

export const AVATAR_OPTIONS = [
  '🐣', '🦊', '🐻', '🐰', '🦁', '🐼', '🐯', '🐶', '🐱', '🦖', '🚀', '⚽',
];

export const TODO_EMOJIS = [
  '👟', '🧺', '📱', '✏️', '📚', '🪥', '🎒', '🧹', '🛏️', '🎹', '🥣', '🏃', '🧩', '🎨', '🐶', '💧',
];

export const REWARD_EMOJIS = [
  '🎟️', '🎮', '🍦', '🍕', '🎁', '🍫', '🎬', '🎡', '📖', '🧸', '⚽', '💰', '🧃', '🍰', '🎨', '🏕️',
];

/**
 * 50칸 문방구 뽑기판 기본 비율
 * - 1등(⭐10): 1장 (2%)
 * - 2등(⭐7):  3장 (6%)
 * - 3등(⭐5):  7장 (14%)
 * - 4등(⭐2 + 🎟️ 한 번 더 뽑기!): 10장 (20%)
 * - 5등(⭐1): 29장 (58%)
 * 합계: 50칸 (4등은 무료 재뽑기이므로 순소모 40칸 → 한 달 최대 31일 + 상점 뽑기권 여유 ~9~15회)
 */
export const DEFAULT_GACHA_CONFIG: GachaTierConfig[] = [
  { rank: 1, label: '1등', count: 1, stars: 10, bonusDraw: false },
  { rank: 2, label: '2등', count: 3, stars: 7, bonusDraw: false },
  { rank: 3, label: '3등', count: 7, stars: 5, bonusDraw: false },
  { rank: 4, label: '4등', count: 10, stars: 2, bonusDraw: true },
  { rank: 5, label: '5등', count: 29, stars: 1, bonusDraw: false },
];

export const DEFAULT_TODOS: TodoItem[] = [
  { id: 'todo-shoes', title: '신발 정리하기', emoji: '👟', schedule: 'daily', active: true },
  { id: 'todo-laundry', title: '세탁통에 옷 예쁘게 넣기', emoji: '🧺', schedule: 'daily', active: true },
  { id: 'todo-homerun', title: '홈런 하기', emoji: '📱', schedule: 'daily', active: true },
  { id: 'todo-homework', title: '숙제 하기', emoji: '✏️', schedule: 'daily', active: true },
  { id: 'todo-reading', title: '책 15분 읽기', emoji: '📚', schedule: 'daily', active: true },
  { id: 'todo-brush', title: '저녁 양치질 하기', emoji: '🪥', schedule: 'daily', active: true },
  { id: 'todo-bag', title: '내일 준비물 챙기기', emoji: '🎒', schedule: 'weekdays', active: true },
];

export const DEFAULT_REWARDS: RewardItem[] = [
  {
    id: 'reward-extra-draw',
    title: '뽑기 한 번 더!',
    emoji: '🎟️',
    cost: 5,
    description: '뽑기판에서 1번 더 뽑을 수 있는 보너스 뽑기권!',
    effect: 'extra_draw',
    active: true,
  },
  {
    id: 'reward-screen',
    title: '게임 · 영상 20분 추가',
    emoji: '🎮',
    cost: 10,
    description: '약속한 시간에 20분 더 즐기기',
    effect: 'none',
    active: true,
  },
  {
    id: 'reward-snack',
    title: '편의점 간식 1개',
    emoji: '🍦',
    cost: 15,
    description: '먹고 싶은 과자나 아이스크림 고르기',
    effect: 'none',
    active: true,
  },
  {
    id: 'reward-dinner',
    title: '주말 저녁 메뉴 선택권',
    emoji: '🍕',
    cost: 25,
    description: '내가 고른 메뉴로 가족 저녁 먹기',
    effect: 'none',
    active: true,
  },
  {
    id: 'reward-gift',
    title: '원하는 선물 교환권',
    emoji: '🎁',
    cost: 60,
    description: '부모님과 함께 고르는 장난감 또는 책',
    effect: 'none',
    active: true,
  },
];
