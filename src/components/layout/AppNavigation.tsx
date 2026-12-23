"use client";

import {
  BookOpen,
  LayoutDashboard,
  Piano,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/practice", label: "Practice", icon: Piano },
  { href: "/app/profile", label: "Profile", icon: UserRound },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/app/dashboard") {
    return pathname === "/app/dashboard";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNavigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh bg-[#07070b] text-zinc-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.08] bg-[#0b0b10]/95 px-4 py-6 backdrop-blur-xl md:flex">
        <Link
          href="/app/dashboard"
          className="flex min-h-11 items-center gap-3 px-3 text-lg font-semibold text-white"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15">
            <Piano className="h-5 w-5 text-amber-400" />
          </span>
          PianoPath
        </Link>

        <nav className="mt-8 space-y-2" aria-label="Primary navigation">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                  active
                    ? "bg-amber-500/10 text-amber-300"
                    : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            );
          })}
          <Link
            href="/app/dashboard"
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100"
          >
            <BookOpen className="h-5 w-5" />
            Lessons
          </Link>
        </nav>
      </aside>

      <main className="min-w-0 pb-20 md:ml-64 md:pb-0">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 grid h-16 grid-cols-4 border-t border-white/[0.08] bg-[#0b0b10]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
        aria-label="Mobile navigation"
      >
        {[
          ...navigation.slice(0, 2),
          { href: "/app/dashboard", label: "Lessons", icon: BookOpen },
          navigation[2],
        ].map(({ href, label, icon: Icon }) => {
          const active =
            label === "Lessons"
              ? pathname.startsWith("/app/lessons")
              : isActive(pathname, href);
          return (
            <Link
              key={label}
              href={label === "Lessons" ? "/app/dashboard" : href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition ${
                active ? "text-amber-400" : "text-zinc-500"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
