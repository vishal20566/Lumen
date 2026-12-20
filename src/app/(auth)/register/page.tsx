"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { AuthFrame, Field } from "@/components/AuthFrame";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/register", { method: "POST", body: { name, email, password } });
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) {
        setError("Account created, but sign-in failed. Try logging in.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      title="Create your workspace"
      subtitle="Upload a resume, match a job post, and track ATS scores."
      alt={<Link href="/login">Already registered? Sign in</Link>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Name" value={name} onChange={setName} />
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        <Field label="Password (8+ characters)" type="password" value={password} onChange={setPassword} minLength={8} />
        {error && <p className="text-sm text-clay">{error}</p>}
        <button className="w-full rounded-full bg-ink py-3 text-parchment" disabled={busy}>
          {busy ? "Creating…" : "Create account"}
        </button>
      </form>
    </AuthFrame>
  );
}
