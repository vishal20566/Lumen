export function AuthFrame({
  title,
  subtitle,
  alt,
  children,
}: {
  title: string;
  subtitle: string;
  alt: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen place-items-center bg-ink px-6 text-parchment">
      <div className="w-full max-w-md">
        <p className="font-display text-3xl">Lumen</p>
        <h1 className="mt-8 font-display text-4xl">{title}</h1>
        <p className="mt-2 text-parchment/70">{subtitle}</p>
        <div className="mt-8 rounded-3xl bg-parchment p-6 text-ink shadow-card">{children}</div>
        <p className="mt-6 text-sm text-parchment/70">{alt}</p>
      </div>
    </div>
  );
}

export function Field({
  label,
  type = "text",
  value,
  onChange,
  minLength,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-ink/60">{label}</span>
      <input
        className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none ring-moss focus:ring-2"
        type={type}
        value={value}
        minLength={minLength}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </label>
  );
}
