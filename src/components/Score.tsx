export function ScoreRing({ score, label = "ATS" }: { score?: number | null; label?: string }) {
  const clamped = Math.max(0, Math.min(100, score ?? 0));
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const tone = clamped >= 75 ? "#1f6f5b" : clamped >= 50 ? "#c45c26" : "#8b3a2a";

  return (
    <div className="flex items-center gap-4">
      <svg width="108" height="108" viewBox="0 0 108 108">
        <circle cx="54" cy="54" r={r} fill="none" stroke="#d7d0c3" strokeWidth="10" />
        <circle
          cx="54"
          cy="54"
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 54 54)"
        />
        <text x="54" y="58" textAnchor="middle" className="fill-ink" fontSize="22" fontFamily="var(--font-display)">
          {clamped}
        </text>
      </svg>
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-ink/50">{label}</p>
        <p className="font-display text-xl">out of 100</p>
      </div>
    </div>
  );
}

export function SkillList({ skills, tone = "moss" }: { skills?: string[] | null; tone?: "moss" | "clay" }) {
  if (!skills?.length) return <p className="text-sm text-ink/50">None detected.</p>;
  const cls =
    tone === "clay" ? "border-clay/30 bg-clay/10 text-clay" : "border-moss/25 bg-moss/10 text-moss";
  return (
    <ul className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li key={skill} className={`rounded-full border px-3 py-1 text-xs font-medium ${cls}`}>
          {skill}
        </li>
      ))}
    </ul>
  );
}
