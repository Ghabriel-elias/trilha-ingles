import type { Level, PlanDay, Task } from "../types";
import { courseByKey, listening, trail } from "./courses";
import { addDays, fromKey } from "./dates";

export const PLAN_DAYS = 26 * 7;
const LISTENING_FROM_DAY = 12 * 7;

const BRITISH_COUNCIL: Record<Level, string> = {
  A1: "https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar",
  A2: "https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar",
  B1: "https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar",
  B2: "https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar",
  Escuta: "https://learnenglish.britishcouncil.org/skills/listening",
};

export const monthOf = (dayIndex: number) => Math.min(6, Math.floor(dayIndex / 30.4) + 1);

function extraTasks(day: Omit<PlanDay, "tasks">, level: Level): Task[] {
  const t: Task[] = [];
  const id = (s: string) => `${day.date}:${s}`;
  if (day.isReview) {
    t.push({ id: id("review"), text: "Revisão da semana: releia as palavras que você anotou e assista de novo a aula que achou mais difícil." });
    t.push({ id: id("rest"), text: "Descanse. Uma pausa por semana ajuda a fixar o que você aprendeu." });
    return t;
  }
  t.push({ id: id("words"), text: "Anote 5 palavras novas das aulas de hoje e repita cada uma em voz alta 3 vezes." });
  if (day.month <= 2) {
    t.push({ id: id("shadow"), text: "Pronúncia: pause o vídeo e repita as frases do professor junto com ele (5 min)." });
  }
  if (day.month >= 3 && [2, 4, 6].includes(day.weekday)) {
    t.push({ id: id("ai"), text: "Converse 10 min em inglês com uma IA no modo de voz e peça para ela corrigir seus erros." });
  }
  if (day.weekday === 6) {
    t.push({
      id: id("bc"),
      text: `Faça os exercícios de gramática do British Council do seu nível (${level}).`,
      link: { label: "Abrir exercícios", href: BRITISH_COUNCIL[level] },
    });
  }
  if (day.month >= 5 && day.weekday === 3) {
    t.push({
      id: id("tandem"),
      text: "Converse 15 min com um estrangeiro num app de troca de idiomas.",
      link: { label: "Abrir Tandem", href: "https://www.tandem.net" },
    });
  }
  return t;
}

export function buildPlan(start: string): PlanDay[] {
  const days: Omit<PlanDay, "tasks">[] = [];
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
    const left = studyDays.length - i;
    const target = remainingSeconds / left;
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

  let lastLevel: Level = "A1";
  return days.map((d) => {
    const first = d.lessons[0] ? trail.find((l) => l.id === d.lessons[0]) : undefined;
    if (first) lastLevel = courseByKey.get(first.courseKey)!.level;
    const tasks = extraTasks(d, lastLevel);
    if (d.index === 90 || d.index === PLAN_DAYS - 1) {
      tasks.push({
        id: `${d.date}:efset`,
        text: "Checkpoint: faça o teste de nível gratuito e veja quanto você evoluiu.",
        link: { label: "Abrir EF SET", href: "https://www.efset.org/pt/" },
      });
    }
    return { ...d, tasks };
  });
}
