import { GachaBoard, GachaRank, GachaSlot, GachaTierConfig, TodoItem } from '../types';
import { isDateWeekday } from './date';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateGachaBoard(month: string, config: GachaTierConfig[]): GachaBoard {
  const pool: Array<{ rank: GachaRank; stars: number; bonusDraw: boolean }> = [];

  for (const tier of config) {
    const count = Math.max(0, Math.floor(tier.count));
    for (let i = 0; i < count; i++) {
      pool.push({
        rank: tier.rank,
        stars: Math.max(0, Math.floor(tier.stars)),
        bonusDraw: tier.bonusDraw,
      });
    }
  }

  // Fallback safeguard if all counts were zeroed out
  if (pool.length === 0) {
    pool.push({ rank: 5, stars: 1, bonusDraw: false });
  }

  const shuffled = shuffleArray(pool);
  const slots: GachaSlot[] = shuffled.map((item, idx) => ({
    index: idx + 1,
    rank: item.rank,
    stars: item.stars,
    bonusDraw: item.bonusDraw,
    openedAt: null,
    openedDate: null,
  }));

  return {
    month,
    totalSlots: slots.length,
    slots,
  };
}

export interface RankRemainingStat {
  rank: GachaRank;
  label: string;
  stars: number;
  bonusDraw: boolean;
  remaining: number;
  total: number;
}

export function getBoardStats(board: GachaBoard): {
  remainingSlots: number;
  openedSlots: number;
  byRank: RankRemainingStat[];
} {
  const rankMap = new Map<GachaRank, RankRemainingStat>();
  const labels: Record<GachaRank, string> = {
    1: '1등',
    2: '2등',
    3: '3등',
    4: '4등',
    5: '5등',
  };

  let openedSlots = 0;
  for (const slot of board.slots) {
    const existing = rankMap.get(slot.rank);
    const isOpened = slot.openedAt !== null;
    if (isOpened) openedSlots += 1;

    if (!existing) {
      rankMap.set(slot.rank, {
        rank: slot.rank,
        label: labels[slot.rank],
        stars: slot.stars,
        bonusDraw: slot.bonusDraw,
        remaining: isOpened ? 0 : 1,
        total: 1,
      });
    } else {
      existing.total += 1;
      if (!isOpened) existing.remaining += 1;
    }
  }

  const byRank = ([1, 2, 3, 4, 5] as GachaRank[])
    .map((r) => rankMap.get(r))
    .filter((v): v is RankRemainingStat => Boolean(v));

  return {
    remainingSlots: board.slots.length - openedSlots,
    openedSlots,
    byRank,
  };
}

export function getTodosForDate(todos: TodoItem[], dateKey: string): TodoItem[] {
  const weekday = isDateWeekday(dateKey);
  return todos.filter((t) => {
    if (!t.active) return false;
    if (t.schedule === 'daily') return true;
    if (t.schedule === 'weekdays') return weekday;
    return !weekday;
  });
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
