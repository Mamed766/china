"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FaHome, FaUsers, FaBars, FaTimes, FaSignOutAlt } from "react-icons/fa";
import { CiViewBoard } from "react-icons/ci";
import { useLocale } from "next-intl";
import api from "../utils/api";
import { cn } from "./utils/utils";
import FloatingChatButtons from "@/app/_components/FloatingChatButtons";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();

  // ——— hooks ALWAYS first & unconditional ———
  const [isOpen, setIsOpen] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // login səhifəsi?
  const isAuthPage = useMemo(
    () => /\/admin\/login(?:\/)?$/.test(pathname),
    [pathname]
  );

  // localStorage: guard DAXİLİNDƏ (hook-un özü şərtsiz çağrılır!)
  useEffect(() => {
    if (isAuthPage) return;
    const stored =
      typeof window !== "undefined"
        ? localStorage.getItem("admin_sidebar_open")
        : null;
    if (stored != null) setIsOpen(stored === "1");
  }, [isAuthPage]);

  useEffect(() => {
    if (isAuthPage) return;
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_sidebar_open", isOpen ? "1" : "0");
    }
  }, [isOpen, isAuthPage]);

  // Aktiv link – dashboard exact, digərləri startsWith
  const isActive = (href) => {
    const adminRoot = `/${locale}/admin`;
    if (href === adminRoot) return pathname === adminRoot;
    return pathname === href || pathname.startsWith(href + "/");
  };

  const SIDEBAR_W = isOpen ? "w-[250px]" : "w-[70px]";

  const menuItems = useMemo(
    () => [
      { title: "Bloqlar", href: `/${locale}/admin`, icon: FaHome },
      { title: "Contact", href: `/${locale}/admin/contact`, icon: FaUsers },
    ],
    [locale]
  );

  const handleLogout = async () => {
    try {
      await api.post("/admin/logout", {}, { withCredentials: true });
    } catch (_) {
      // no-op
    } finally {
      router.push(`/${locale}/admin/login`);
    }
  };

  // ——— render guard EN SONDA ———
  if (isAuthPage) return null;

  return (
    <>
      <aside
        className={cn(
          // sticky + normal flow -> content sağa itələnir
          "sticky top-0 self-start h-screen border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-dark transition-all duration-300 overflow-hidden",
          SIDEBAR_W
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header + toggle */}
          <div className="flex items-center justify-between p-4">
            {isOpen && <span className="text-xl font-bold">Admin</span>}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="rounded p-2 hover:bg-gray-100 dark:hover:bg-[#FFFFFF1A]"
              aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
            >
              {isOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>

          {/* Menu */}
          <nav className="mt-2 flex-1 overflow-y-auto">
            <ul className="space-y-2 px-2 pb-4">
              {menuItems.map((item) => {
                // Hydration üçün: mount olmayana qədər neutral
                const Active = mounted && isActive(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.title}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-4 py-2 rounded-lg transition",
                        Active
                          ? "bg-green-100 text-green-600 dark:bg-green-700 dark:text-white"
                          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#FFFFFF1A]"
                      )}
                    >
                      <Icon className="text-lg shrink-0" />
                      {isOpen && <span className="truncate">{item.title}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom: Logout */}
          <div className="border-t border-gray-200 p-4 dark:border-gray-800">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600"
            >
              <FaSignOutAlt />
              {isOpen && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
