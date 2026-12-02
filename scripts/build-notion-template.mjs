// Generates the Notion import package (Markdown + CSV) into public/notion/.
// Run: node scripts/build-notion-template.mjs  (then zip the folder; see package.json "notion" script)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const courses = JSON.parse(readFileSync(join(root, "src/data/courses.json"), "utf8"));
const out = join(root, "notion-template", "Trilha de Inglês");
rmSync(join(root, "notion-template"), { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const csv = (rows) =>
  "﻿" +
  rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n") +
  "\r\n";

// Same distribution as the site (src/lib/plan.ts), using a Monday as reference start.
const trailCourses = courses.filter((c) => c.key !== "bbc");
const trail = trailCourses.flatMap((c) => c.lessons.map((l) => ({ ...l, course: c })));
const start = new Date(2026, 0, 5);
const days = Array.from({ length: 182 }, (_, i) => {
  const d = new Date(start);
  d.setDate(d.getDate() + i);
  return { i, weekday: d.getDay(), month: Math.min(6, Math.floor(i / 30.4) + 1), lessons: [] };
});
const study = days.filter((d) => d.weekday !== 0);
let remaining = trail.reduce((a, l) => a + l.seconds, 0);
let cursor = 0;
study.forEach((day, j) => {
  const target = remaining / (study.length - j);
  let sum = 0;
  while (cursor < trail.length && (sum === 0 || sum + trail[cursor].seconds / 2 <= target)) {
    sum += trail[cursor].seconds;
    day.lessons.push(trail[cursor]);
    cursor++;
  }
  remaining -= sum;
});
const monthOf = new Map();
const dayOf = new Map();
for (const d of days) for (const l of d.lessons) {
  monthOf.set(l.id, d.month);
  dayOf.set(l.id, d.i + 1);
}

const lessonRows = [["Aula", "Módulo", "Nível", "Mês do plano", "Dia do plano", "Ordem", "Duração (min)", "Link", "Concluída", "Minhas anotações"]];
trail.forEach((l, i) =>
  lessonRows.push([
    l.title,
    `${l.course.teacher} · ${l.course.name}`,
    l.course.level,
    monthOf.get(l.id),
    dayOf.get(l.id),
    i + 1,
    Math.round(l.seconds / 60),
    `https://www.youtube.com/watch?v=${l.id}`,
    "No",
    "",
  ]),
);
writeFileSync(join(out, "Aulas.csv"), csv(lessonRows));

const goals = [
  ["Mês 1", "ABC Fluent Nível 0 e 1: sons, palavras do dia a dia e as primeiras frases."],
  ["Mês 2", "Inglês Unlocked A1: apresentar-se, rotina, perguntas e respostas simples."],
  ["Mês 3", "Fim do A1 e começo do A2. Comece a conversar com IA 3 vezes por semana."],
  ["Mês 4", "Fim do A2, começo do B1 e um episódio por dia do BBC 6 Minute English."],
  ["Mês 5", "Inglês Unlocked B1: trabalho, viagens e opiniões. Troca de idiomas no Tandem."],
  ["Mês 6", "Inglês Unlocked B2 e teste de nível no EF SET."],
];

writeFileSync(
  join(out, "Trilha de Inglês · 6 meses.md"),
  `# Trilha de Inglês · 6 meses

Do zero ao B2 com aulas gratuitas do YouTube. Este é o seu caderno: anote cada aula do seu jeito.

Site da trilha: https://ghabriel-elias.github.io/trilha-ingles/

## Como usar
1. Abra a tabela **Aulas**: são as ${trail.length} aulas da trilha, na ordem, com o link do vídeo, o módulo e o mês e dia do plano.
2. Agrupe por **Módulo** (menu da visualização → Agrupar → Módulo) para ver a trilha separada por curso.
3. Clique no título de uma aula para abrir a página dela e escrever suas anotações ali dentro. Para notas curtas, use a coluna **Minhas anotações**.
4. Marque **Concluída** quando terminar. Dica: mude o tipo dessa coluna para Caixa de seleção.

## Plano de 6 meses
${goals.map(([m, g]) => `- **${m}**: ${g}`).join("\n")}

## Rotina de cada dia (cerca de 30 a 45 minutos)
- Assista às aulas do dia no site (uns 20 minutos).
- Anote as palavras e regras novas na página da aula e repita em voz alta.
- Domingo: releia as anotações da semana e descanse.

## Materiais
- Exercícios de gramática: https://learnenglish.britishcouncil.org/grammar
- Escuta com transcrição: https://www.bbc.co.uk/learningenglish/english/features/6-minute-english
- Flashcards: https://apps.ankiweb.net
- Teste de nível: https://www.efset.org/pt/
`,
);
// Minimal ZIP writer (stored, UTF-8 file names) so accents survive on every unzipper.
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function zip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data } of files) {
    const nameBuf = Buffer.from(name, "utf8");
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt32LE(0, 10);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, nameBuf, data);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt32LE(0, 12);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBuf);
    offset += 30 + nameBuf.length + data.length;
  }
  const centralBuf = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralBuf, end]);
}

const names = ["Trilha de Inglês · 6 meses.md", "Aulas.csv"];
mkdirSync(join(root, "public"), { recursive: true });
writeFileSync(
  join(root, "public", "trilha-ingles-notion.zip"),
  zip(names.map((n) => ({ name: `Trilha de Inglês/${n}`, data: readFileSync(join(out, n)) }))),
);
console.log(`ok: ${trail.length} aulas → public/trilha-ingles-notion.zip`);
