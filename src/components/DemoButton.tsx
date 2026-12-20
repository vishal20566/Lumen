"use client";

import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { api } from "@/lib/api";

type DemoResponse = {
  ok: boolean;
  email: string;
  password: string;
};

export function DemoButton({
  label = "Try Demo Account",
  className = "rounded-full bg-moss px-6 py-3 text-sm font-medium text-white transition hover:bg-moss/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss disabled:opacity-60",
}: {
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function launchDemo() {
    setBusy(true);
    setError("");
    try {
      const demo = await api<DemoResponse>("/api/demo", { method: "POST" });
      const result = await signIn("credentials", {
        email: demo.email,
        password: demo.password,
        redirect: false,
      });
      if (result?.error) {
        setError("Could not sign in to the demo account. Please try again.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not launch demo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={launchDemo} disabled={busy} className={className}>
        {busy ? "Preparing demo…" : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-clay">
          {error}
        </p>
      )}
    </div>
  );
}
