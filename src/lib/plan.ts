import type { PlanDay } from "../types";
import { listening, trail } from "./courses";
import { addDays, fromKey } from "./dates";

export const PLAN_DAYS = 26 * 7;
const LISTENING_FROM_DAY = 12 * 7;

export const monthOf = (dayIndex: number) => Math.min(6, Math.floor(dayIndex / 30.4) + 1);

export function buildPlan(start: string): PlanDay[] {
  const days: PlanDay[] = [];
  for (let i = 0; i < PLAN_DAYS; i++) {
    const date = addDays(start, i);
    const weekday = fromKey(date).getDay();
    days.push({
      index: i,
      date,
      weekday,
      week: Math.floor(i / 7) + 1,
      month: monthOf(i),
      isReview: weekday === 0,
      lessons: [],
      listening: [],
    });
  }

  const studyDays = days.filter((d) => !d.isReview);
  let remainingSeconds = trail.reduce((a, l) => a + l.seconds, 0);
  let cursor = 0;
  studyDays.forEach((day, i) => {
    const target = remainingSeconds / (studyDays.length - i);
    let sum = 0;
    while (cursor < trail.length && (sum === 0 || sum + trail[cursor].seconds / 2 <= target)) {
      sum += trail[cursor].seconds;
      day.lessons.push(trail[cursor].id);
      cursor++;
    }
    remainingSeconds -= sum;
  });

  let listenCursor = 0;
  for (const day of studyDays) {
    if (day.index >= LISTENING_FROM_DAY && listenCursor < listening.length) {
      day.listening.push(listening[listenCursor++].id);
    }
  }
  return days;
}
