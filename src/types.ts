import { CharacterSoundId } from './lib/characters';

export type ChildId = string;

export type ThemeId = 'coral' | 'mint' | 'ocean' | 'berry';

export type TodoSchedule = 'daily' | 'weekdays' | 'weekends';

export interface TodoItem {
  id: string;
  title: string;
  emoji: string;
  schedule: TodoSchedule;
  active: boolean;
}

export type GachaRank = 1 | 2 | 3 | 4 | 5;

export interface GachaTierConfig {
  rank: GachaRank;
  label: string;
  count: number;
  stars: number;
  bonusDraw: boolean;
}

export interface GachaSlot {
  index: number; // 1-based slot number on the board
  rank: GachaRank;
  stars: number;
  bonusDraw: boolean;
  openedAt: string | null; // ISO timestamp or null
  openedDate: string | null; // YYYY-MM-DD
}

export interface GachaBoard {
  month: string; // YYYY-MM
  totalSlots: number;
  slots: GachaSlot[];
}

export type RewardEffect = 'none' | 'extra_draw';

export interface RewardItem {
  id: string;
  title: string;
  emoji: string;
  cost: number;
  description: string;
  effect: RewardEffect;
  active: boolean;
}

export type LogType = 'approve' | 'draw' | 'redeem' | 'refund' | 'manual' | 'reset_board';

export interface ActivityLog {
  id: string;
  type: LogType;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO
  title: string;
  starDelta: number;
  detail?: string;
  rewardEffect?: RewardEffect;
  refundedAt?: string;
}

export interface ChildProfile {
  id: ChildId;
  name: string;
  grade: number;
  avatar: string;
  characterId: CharacterSoundId;
  theme: ThemeId;
}

export interface TodayProgress {
  date: string; // YYYY-MM-DD
  checkedIds: string[];
  approvedAt: string | null;
  ticketGranted: boolean;
}

export interface AppState {
  version: number;
  initialized: boolean;
  parentPin: string;
  soundEnabled: boolean;
  profile: ChildProfile;
  stars: number;
  drawTickets: number;
  lastApprovedDate: string | null;
  todos: TodoItem[];
  today: TodayProgress;
  gachaConfig: GachaTierConfig[];
  gachaBoard: GachaBoard;
  rewards: RewardItem[];
  logs: ActivityLog[];
}

export interface SharedTemplatePayload {
  kind: 'todo-gacha-template-v1';
  todos: TodoItem[];
  rewards: RewardItem[];
  gachaConfig: GachaTierConfig[];
}
