const benefits = [
  [
    "leaf",
    <>
      No Artificial
      <br />
      Sweeteners
    </>,
  ],
  [
    "flask",
    <>
      No Artificial
      <br />
      Flavours
    </>,
  ],
  [
    "fruit",
    <>
      Made with
      <br />
      Real Fruit
    </>,
  ],
  [
    "snow",
    <>
      Best Served
      <br />
      Chilled
    </>,
  ],
  [
    "carton",
    <>
      200 ml Convenient
      <br />
      Pack
    </>,
  ],
] as const;
function BenefitIcon({ kind }: { kind: string }) {
  return (
    <svg
      viewBox="0 0 76 76"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="38" cy="38" r="35" />
      {kind === "leaf" && (
        <>
          <path d="M33 56c0-15 9-26 17-33M34 47C21 47 18 31 25 25c11-1 15 10 12 18M38 38c0-12 9-18 19-18 2 16-5 28-19 28" />
          <path d="m28 31 6 14" />
        </>
      )}
      {kind === "flask" && (
        <>
          <path d="M31 18h14v5l-2 3v7l11 24c1 3-2 4-4 4H26c-3 0-5-2-3-5l11-23v-7l-3-3zM30 47h17" />
          <path d="m33 43 4-7 5 8M31 53l7-4 7 5" />
        </>
      )}
      {kind === "fruit" && (
        <>
          <path d="M39 30c-17-15-29 6-17 21 7 9 11 6 16 5 10 5 17-3 18-12 2-12-8-19-17-14zM38 30c0-9-4-13-8-14M39 23c2-7 9-9 14-7-1 8-8 10-14 7" />
          <path d="M46 34c4 1 5 4 5 7" />
        </>
      )}
      {kind === "snow" && (
        <>
          <path d="M38 17v42M20 27l36 22M20 49l36-22M32 21l6 5 6-5M32 55l6-5 6 5M20 35l7-3-1-8M50 52l-1-8 8-3M19 41l8 3-1 8M50 24l-1 8 8 3" />
        </>
      )}
      {kind === "carton" && (
        <>
          <path d="M26 60V31l7-11h14l5 11v29zM26 31h26M33 20v-5h13v5M42 32v28M42 32l5-12M33 20l9 12" />
          <path d="M36 16v4m4-4v4m3-4v4" />
        </>
      )}
    </svg>
  );
}
export function Benefits() {
  return (
    <section className="benefits" aria-label="Sippy product benefits">
      {benefits.map(([kind, label]) => (
        <div className={`benefit benefit-${kind}`} key={kind}>
          <BenefitIcon kind={kind} />
          <p>{label}</p>
        </div>
      ))}
    </section>
  );
}
