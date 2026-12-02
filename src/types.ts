export type Level = "A1" | "A2" | "B1" | "B2" | "Escuta";

export interface Lesson {
  id: string;
  title: string;
  seconds: number;
}

export interface Course {
  key: string;
  name: string;
  teacher: string;
  level: Level;
  color: string;
  blurb: string;
  playlistId: string;
  lessons: Lesson[];
}

export interface TrailLesson extends Lesson {
  index: number;
  courseKey: string;
  track: "trail" | "listening";
}

export interface PlanDay {
  index: number;
  date: string;
  weekday: number;
  week: number;
  month: number;
  isReview: boolean;
  lessons: string[];
  listening: string[];
}

export interface Note {
  text: string;
  updatedAt: number;
}

export interface Profile {
  name: string;
  start: string;
  done: Record<string, number>;
  notes?: Record<string, Note>;
}
