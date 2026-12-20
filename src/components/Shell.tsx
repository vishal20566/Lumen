"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/upload", label: "Upload" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data } = useSession();

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_circle_at_10%_-10%,#d7eadf,transparent_45%),radial-gradient(900px_circle_at_100%_0%,#f3dcc8,transparent_40%),#f4efe4]">
      <header className="border-b border-ink/10 bg-parchment/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="font-display text-2xl font-medium tracking-tight">
            Lumen
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            {links.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={active ? "font-medium text-moss" : "text-ink/70 hover:text-ink"}
                >
                  {link.label}
                </Link>
              );
            })}
            <button
              className="rounded-full border border-ink/15 px-3 py-1 text-ink/70 hover:border-moss hover:text-moss"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              Sign out
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
      <footer className="mx-auto max-w-6xl px-6 pb-10 text-xs text-ink/45">
        Signed in as {data?.user?.email}
      </footer>
    </div>
  );
}
