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

export interface Task {
  id: string;
  text: string;
  link?: { label: string; href: string };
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
  tasks: Task[];
}

export interface Profile {
  name: string;
  start: string;
  done: Record<string, number>;
  watched: Record<string, number>;
  tasks: Record<string, string[]>;
}
