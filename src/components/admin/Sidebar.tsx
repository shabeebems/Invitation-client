"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { API_URL } from "@/lib/api";
import { markSignedOut } from "@/lib/session";
import { useAdmin } from "./AdminContext";
import BrandMark from "@/components/brand/BrandMark";
import BrandWordmark from "@/components/brand/BrandWordmark";
import { BRAND_NAME } from "@/lib/brand";
import {
  CategoriesIcon,
  DashboardIcon,
  LogoutIcon,
  MusicIcon,
  TemplatesIcon,
  UsersIcon,
  WorksIcon,
} from "./icons";

const groups = [
  {
    label: "Overview",
    items: [{ href: "/admin/dashboard", label: "Dashboard", icon: DashboardIcon }],
  },
  {
    label: "Catalog",
    items: [
      { href: "/admin/categories", label: "Categories", icon: CategoriesIcon },
      { href: "/admin/templates", label: "Templates", icon: TemplatesIcon },
      { href: "/admin/admin-songs", label: "Music", icon: MusicIcon },
    ],
  },
  {
    label: "Studio",
    items: [
      { href: "/admin/works", label: "Works", icon: WorksIcon },
      { href: "/admin/users", label: "Users", icon: UsersIcon },
    ],
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, loading } = useAdmin();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const name = user?.name || (loading ? "" : "Admin");

  async function logout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Could not log out");
      }

      markSignedOut();
      onNavigate?.();
      window.location.replace("/login");
    } catch {
      setLogoutError("Could not log out");
      setLoggingOut(false);
    }
  }

  return (
    <aside
      id="admin-sidebar"
      className="flex h-full w-[min(248px,85vw)] shrink-0 flex-col border-r border-[#e6e8ec] bg-white px-4 py-6 text-[#1c1f24] shadow-[8px_0_24px_-18px_rgb(0_0_0_/_0.35)] lg:w-[248px] lg:shadow-none"
    >
      <Link href="/admin/dashboard" onClick={onNavigate} className="flex items-center gap-3 px-2">
        <BrandMark priority className="h-9 w-auto shrink-0" />
        <span className="min-w-0" aria-label={`${BRAND_NAME} admin`}>
          <BrandWordmark className="text-[1.45rem]" />
          <span className="mt-1.5 block text-[10px] font-medium tracking-[0.22em] text-zinc-400 uppercase">Admin</span>
        </span>
      </Link>

      <div className="mt-7 flex items-center gap-3 rounded-2xl bg-[#f4f5f7] px-3 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111827] text-xs font-bold text-white">
          {loading ? "" : initials(name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="truncate text-xs text-zinc-500">{user?.email || "Studio"}</p>
        </div>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-6 overflow-auto">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
              {group.label}
            </p>
            <div className="mt-2 flex flex-col gap-1">
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href === "/admin/templates" && pathname.startsWith("/admin/templates/")) ||
                  (item.href === "/admin/works" && pathname.startsWith("/admin/works/")) ||
                  (item.href !== "/admin/dashboard" &&
                    item.href !== "/admin/templates" &&
                    item.href !== "/admin/works" &&
                    pathname.startsWith(`${item.href}/`));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#111827] text-white"
                        : "text-[#3f4550] hover:bg-[#f4f5f7] hover:text-[#111827]"
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="pt-4">
        {logoutError ? <p className="mb-2 px-3 text-xs text-[#f3b4b4]">{logoutError}</p> : null}
        <Link
          href="/"
          onClick={onNavigate}
          className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-500 hover:bg-[#f4f5f7] hover:text-[#111827]"
        >
          View site
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-500 transition hover:bg-[#f4f5f7] hover:text-[#111827] disabled:opacity-60"
        >
          <LogoutIcon className="h-[18px] w-[18px]" />
          {loggingOut ? "Logging out…" : "Log out"}
        </button>
      </div>
    </aside>
  );
}
