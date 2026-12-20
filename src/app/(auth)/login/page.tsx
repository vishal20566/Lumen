"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FormEvent, useState } from "react";
import { AuthFrame, Field } from "@/components/AuthFrame";
import { DemoButton } from "@/components/DemoButton";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setBusy(false);
    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <AuthFrame
      title="Welcome back"
      subtitle="Sign in to continue analyzing resumes."
      alt={<Link href="/register">Need an account? Create one</Link>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        <Field label="Password" type="password" value={password} onChange={setPassword} />
        {error && <p className="text-sm text-clay">{error}</p>}
        <button className="w-full rounded-full bg-ink py-3 text-parchment" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="mt-6 border-t border-ink/10 pt-5">
        <p className="text-xs text-ink/60">
          Just browsing? Jump straight in with a pre-loaded sample resume and ATS report.
        </p>
        <div className="mt-3">
          <DemoButton
            label="Continue as Demo User"
            className="w-full rounded-full border border-moss/30 bg-moss/10 py-2.5 text-sm font-medium text-moss transition hover:bg-moss/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss disabled:opacity-60"
          />
        </div>
        <p className="mt-2 text-center text-[11px] text-ink/50">
          Demo credentials: <code>demo@lumen.app</code> / <code>DemoUser123!</code>
        </p>
      </div>
    </AuthFrame>
  );
}
