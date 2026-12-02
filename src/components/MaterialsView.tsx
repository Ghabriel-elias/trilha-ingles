const MATERIALS = [
  {
    title: "Exercícios de gramática por nível",
    who: "British Council · LearnEnglish",
    text: "Explicação, exercícios e fichas em PDF. Use aos sábados, no nível em que você estiver.",
    links: [
      { label: "A1–A2", href: "https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar" },
      { label: "B1–B2", href: "https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar" },
      { label: "Escuta", href: "https://learnenglish.britishcouncil.org/skills/listening" },
    ],
  },
  {
    title: "Transcrições do 6 Minute English",
    who: "BBC Learning English",
    text: "Cada episódio tem o texto completo e o vocabulário. Leia junto enquanto escuta.",
    links: [{ label: "Abrir episódios", href: "https://www.bbc.co.uk/learningenglish/english/features/6-minute-english" }],
  },
  {
    title: "Curso extra com certificado",
    who: "Kultivi",
    text: "Curso de inglês completo com exercícios e certificado grátis, para reforçar o que você viu.",
    links: [{ label: "Abrir Kultivi", href: "https://kultivi.com/idiomas/ingles" }],
  },
  {
    title: "Flashcards de vocabulário",
    who: "Anki ou Quizlet",
    text: "Coloque ali as 5 palavras que você anota por dia e revise alguns minutos todo dia.",
    links: [
      { label: "Anki", href: "https://apps.ankiweb.net" },
      { label: "Quizlet", href: "https://quizlet.com" },
    ],
  },
  {
    title: "Conversa com estrangeiros",
    who: "Tandem e HelloTalk",
    text: "Troca de idiomas grátis: você ajuda com português e pratica inglês. Começa no mês 5.",
    links: [
      { label: "Tandem", href: "https://www.tandem.net" },
      { label: "HelloTalk", href: "https://www.hellotalk.com" },
    ],
  },
  {
    title: "Teste de nível",
    who: "EF SET",
    text: "Teste gratuito para medir seu nível. O plano marca no dia 91 e no último dia.",
    links: [{ label: "Fazer o teste", href: "https://www.efset.org/pt/" }],
  },
];

export function MaterialsView() {
  return (
    <div className="materials">
      {MATERIALS.map((m) => (
        <article key={m.title} className="card material">
          <p className="eyebrow">{m.who}</p>
          <h2>{m.title}</h2>
          <p className="muted">{m.text}</p>
          <div className="chips">
            {m.links.map((l) => (
              <a key={l.href} className="chip" href={l.href} target="_blank" rel="noreferrer">
                {l.label} ↗
              </a>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
