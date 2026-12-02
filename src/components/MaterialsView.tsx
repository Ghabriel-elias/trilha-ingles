import { useState } from "react";

interface Item {
  title: string;
  who: string;
  text: string;
  when: string;
  links: { label: string; href: string; download?: boolean }[];
}

interface Section {
  key: string;
  title: string;
  text: string;
  icon: "notion" | "pencil" | "ear" | "cards" | "chat" | "badge" | "gauge";
  items: Item[];
}

const SECTIONS: Section[] = [
  {
    key: "notion",
    title: "Modelo do Notion",
    text: "Todos os módulos e aulas da trilha num Notion seu, para anotar do seu jeito.",
    icon: "notion",
    items: [
      {
        title: "Trilha completa no Notion",
        who: "Modelo para importar",
        text: "Página com o plano de 6 meses e a tabela com as 258 aulas, links, módulo e mês. No Notion: Importar → Markdown e CSV → escolha o arquivo .zip.",
        when: "uma vez só",
        links: [{ label: "Baixar modelo (.zip)", href: `${import.meta.env.BASE_URL}trilha-ingles-notion.zip`, download: true }],
      },
    ],
  },
  {
    key: "atividades",
    title: "Atividades e exercícios",
    text: "Para praticar o que você viu nas aulas, com correção na hora.",
    icon: "pencil",
    items: [
      {
        title: "Gramática A1–A2",
        who: "British Council",
        text: "Explicação curta, exercícios interativos e fichas em PDF para imprimir.",
        when: "meses 1 a 4",
        links: [{ label: "Abrir exercícios", href: "https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar" }],
      },
      {
        title: "Gramática B1–B2",
        who: "British Council",
        text: "Os mesmos tipos de exercício, nos tópicos de intermediário.",
        when: "meses 5 e 6",
        links: [{ label: "Abrir exercícios", href: "https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar" }],
      },
      {
        title: "Leitura e escrita",
        who: "British Council",
        text: "Textos curtos por nível com perguntas de compreensão e modelos de escrita.",
        when: "a partir do mês 3",
        links: [
          { label: "Leitura", href: "https://learnenglish.britishcouncil.org/skills/reading" },
          { label: "Escrita", href: "https://learnenglish.britishcouncil.org/skills/writing" },
        ],
      },
    ],
  },
  {
    key: "escuta",
    title: "Escuta",
    text: "Treine o ouvido com áudio 100% em inglês e acompanhe pelo texto.",
    icon: "ear",
    items: [
      {
        title: "6 Minute English com transcrição",
        who: "BBC Learning English",
        text: "Cada episódio tem o texto completo e o vocabulário. É a escuta diária do plano.",
        when: "a partir do mês 4",
        links: [{ label: "Abrir episódios", href: "https://www.bbc.co.uk/learningenglish/english/features/6-minute-english" }],
      },
      {
        title: "Escuta por nível",
        who: "British Council",
        text: "Áudios curtos de situações do dia a dia com exercícios de compreensão.",
        when: "a partir do mês 2",
        links: [{ label: "Abrir áudios", href: "https://learnenglish.britishcouncil.org/skills/listening" }],
      },
    ],
  },
  {
    key: "vocabulario",
    title: "Vocabulário",
    text: "Revise as palavras novas um pouco todo dia para não esquecer.",
    icon: "cards",
    items: [
      {
        title: "Flashcards com repetição espaçada",
        who: "Anki",
        text: "O app mostra cada palavra no momento certo de revisar. Grátis no computador e no Android.",
        when: "todo dia",
        links: [{ label: "Baixar Anki", href: "https://apps.ankiweb.net" }],
      },
      {
        title: "Flashcards prontos",
        who: "Quizlet",
        text: "Milhares de listas prontas de vocabulário. Bom para revisar pelo celular.",
        when: "todo dia",
        links: [{ label: "Abrir Quizlet", href: "https://quizlet.com" }],
      },
    ],
  },
  {
    key: "conversacao",
    title: "Conversação",
    text: "Falar é o que destrava a fluência. Comece com IA e depois com pessoas.",
    icon: "chat",
    items: [
      {
        title: "Conversa com IA no modo de voz",
        who: "Claude ou ChatGPT",
        text: "Peça: “converse comigo em inglês, no nível básico, e corrija meus erros”.",
        when: "a partir do mês 3",
        links: [
          { label: "Claude", href: "https://claude.ai" },
          { label: "ChatGPT", href: "https://chatgpt.com" },
        ],
      },
      {
        title: "Troca de idiomas",
        who: "Tandem e HelloTalk",
        text: "Você ajuda estrangeiros com português e pratica inglês com eles. Grátis.",
        when: "a partir do mês 5",
        links: [
          { label: "Tandem", href: "https://www.tandem.net" },
          { label: "HelloTalk", href: "https://www.hellotalk.com" },
        ],
      },
    ],
  },
  {
    key: "certificado",
    title: "Cursos extras e certificado",
    text: "Para reforçar a base e ter um certificado para colocar no currículo.",
    icon: "badge",
    items: [
      {
        title: "Inglês para Iniciantes (79 aulas)",
        who: "Professor Kenny",
        text: "Gramática base explicada em português. O dono não libera os vídeos fora do YouTube, então eles abrem lá.",
        when: "reforço do A1",
        links: [{ label: "Abrir no YouTube", href: "https://www.youtube.com/playlist?list=PL41dMNqXopt85RhRgFp_jdoI5Bz7DUG-c" }],
      },
      {
        title: "Inglês completo",
        who: "Kultivi",
        text: "Curso gratuito em português, do zero, com exercícios e certificado grátis.",
        when: "reforço opcional",
        links: [{ label: "Abrir Kultivi", href: "https://kultivi.com/idiomas/ingles" }],
      },
      {
        title: "Bolsas de inglês com aula ao vivo",
        who: "Santander Open Academy",
        text: "Abre bolsas várias vezes por ano, com tutor ao vivo e certificado. Não precisa ser cliente.",
        when: "fique de olho",
        links: [{ label: "Ver bolsas abertas", href: "https://www.santanderopenacademy.com" }],
      },
    ],
  },
  {
    key: "nivel",
    title: "Teste de nível",
    text: "Meça sua evolução e saiba o seu nível real (A1 a C2).",
    icon: "gauge",
    items: [
      {
        title: "Teste de inglês grátis",
        who: "EF SET",
        text: "Teste online de 50 minutos com resultado na hora. Faça no fim do mês 3 e no fim do mês 6.",
        when: "meses 3 e 6",
        links: [{ label: "Fazer o teste", href: "https://www.efset.org/pt/" }],
      },
    ],
  },
];

export function MaterialsView() {
  const [filter, setFilter] = useState<string>("todos");
  const visible = filter === "todos" ? SECTIONS : SECTIONS.filter((s) => s.key === filter);

  return (
    <div className="materials">
      <div className="mat-nav" role="group" aria-label="Filtrar materiais por categoria">
        <button className={`chip filter ${filter === "todos" ? "on" : ""}`} aria-pressed={filter === "todos"} onClick={() => setFilter("todos")}>
          Todos
        </button>
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            className={`chip filter ${filter === s.key ? "on" : ""}`}
            aria-pressed={filter === s.key}
            onClick={() => setFilter(s.key)}
          >
            <SectionIcon name={s.icon} />
            {s.title}
          </button>
        ))}
      </div>
      {visible.map((s) => (
        <section key={s.key} className="mat-section">
          <header className="mat-head">
            <span className="mat-icon">
              <SectionIcon name={s.icon} />
            </span>
            <div>
              <h2>{s.title}</h2>
              <p className="muted">{s.text}</p>
            </div>
          </header>
          <div className="mat-grid">
            {s.items.map((m) => (
              <article key={m.title} className="card material">
                <div className="mat-top">
                  <p className="eyebrow">{m.who}</p>
                  <span className="when mono">{m.when}</span>
                </div>
                <h3>{m.title}</h3>
                <p className="muted">{m.text}</p>
                <div className="chips">
                  {m.links.map((l) => (
                    l.download ? (
                      <a key={l.href} className="chip strong" href={l.href} download>
                        {l.label} ↓
                      </a>
                    ) : (
                      <a key={l.href} className="chip strong" href={l.href} target="_blank" rel="noreferrer">
                        {l.label} ↗
                      </a>
                    )
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function SectionIcon({ name }: { name: Section["icon"] }) {
  const paths: Record<Section["icon"], JSX.Element> = {
    notion: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M9 8v8M9 8l6 8M15 8v8" />
      </>
    ),
    pencil: <path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" />,
    ear: <path d="M8 9a4 4 0 1 1 8 0c0 3-3 4-3 7a3 3 0 0 1-6 0M10 9a2 2 0 1 1 4 0" />,
    cards: (
      <>
        <rect x="3" y="7" width="13" height="13" rx="2" />
        <path d="M8 4h11a2 2 0 0 1 2 2v11" />
      </>
    ),
    chat: <path d="M4 5h16v11H9l-5 4V5zM8 10h8M8 13h5" />,
    badge: (
      <>
        <circle cx="12" cy="9" r="5" />
        <path d="M9 13.5L8 21l4-2 4 2-1-7.5" />
      </>
    ),
    gauge: <path d="M4 16a8 8 0 1 1 16 0M12 16l4-5M8 20h8" />,
  };
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
