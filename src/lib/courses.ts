import raw from "../data/courses.json";
import type { Course, TrailLesson } from "../types";

export const courses = raw as Course[];

export const trailCourses = courses.filter((c) => c.key !== "bbc");
export const listeningCourse = courses.find((c) => c.key === "bbc")!;

function flatten(list: Course[], track: TrailLesson["track"]): TrailLesson[] {
  const out: TrailLesson[] = [];
  for (const c of list) {
    for (const l of c.lessons) out.push({ ...l, index: out.length, courseKey: c.key, track });
  }
  return out;
}

export const trail = flatten(trailCourses, "trail");
export const listening = flatten([listeningCourse], "listening");

export const lessonById = new Map<string, TrailLesson>([...trail, ...listening].map((l) => [l.id, l]));
export const courseByKey = new Map(courses.map((c) => [c.key, c]));

export const formatMinutes = (seconds: number) => {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
};
