"use client";

import ServicesDropdown from "../../_components/ServicesDropdown";
import Sidebar from "../../_components/Sidebar";
import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown } from "lucide-react"; // << ikon

export default function Header() {
  const t = useTranslations("header");
  const pathname = usePathname();
  const router = useRouter();
  const [openSidebar, setOpenSidebar] = useState(false);

  // eyni səhifədəki kartlara smooth-scroll
  const navigateHash = (hash) => {
    if (!hash?.startsWith("#")) return;
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleLanguageChange = (valueOrEvent) => {
    const selectedLocale =
      typeof valueOrEvent === "string"
        ? valueOrEvent
        : valueOrEvent.target.value;
    const segments = pathname.split("/");
    segments[1] = selectedLocale;
    router.push(segments.join("/"));
  };

  const currentLocale = pathname.split("/")[1] || "en";

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between py-[3rem] px-4">
          {/* Left: Logo + Mobile menu button */}
          <div className="flex items-center gap-3">
            {/* Hamburger (md altında görünür) */}
            <button
              onClick={() => setOpenSidebar(true)}
              className="md:hidden rounded-full p-2 hover:bg-gray-100"
              aria-label="Open menu"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeWidth="2"
                  strokeLinecap="round"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              </svg>
            </button>

            <div
              onClick={() => router.push("/")}
              className="flex items-center gap-2"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E7000B] text-white shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
                </svg>
              </span>
              <div className="leading-tight">
                <span className="block text-sm font-semibold tracking-wide">
                  GLOBAL CHINA
                </span>
                <span className="block text-[10px] text-gray-500 -mt-0.5">
                  BUSINESS SERVICES
                </span>
              </div>
            </div>
          </div>

          {/* Center: Nav (sadece md ve üstü) */}
          <nav className="hidden items-center gap-2 md:flex">
            <NavLink
              href="/"
              onClick={(e) => {
                e.preventDefault();
                router.push(`/${currentLocale}`);
              }}
            >
              {t("home")}
            </NavLink>

            <ServicesDropdown onNavigate={navigateHash} />

            <NavLink
              onClick={(e) => {
                e.preventDefault();
                router.push(`/${currentLocale}/blog`);
              }}
            >
              {t("blog")}
            </NavLink>

            <NavLink
              href="/"
              onClick={(e) => {
                e.preventDefault();
                router.push(`/${currentLocale}/appointment`);
              }}
            >
              {t("appointment")}
            </NavLink>

            <NavLink onClick={(e) => router.push("/contact")}>
              {t("contact")}
            </NavLink>
          </nav>

          {/* Right: Lang + buttons */}
          <div className="flex items-center gap-2">
            {/* Dil seçimi */}
            <div className="relative flex items-center">
              <select
                onChange={handleLanguageChange}
                value={currentLocale}
                className="rounded-full border px-3 py-1.5 pr-7 text-sm bg-white outline-none focus:ring-0 cursor-pointer appearance-none"
              >
                <option value="az">AZ</option>
                <option value="en">EN</option>
                <option value="zh-CN">CN</option>
              </select>
              <ChevronDown
                className="absolute right-2 h-4 w-4 text-gray-500 pointer-events-none"
                aria-hidden="true"
              />
            </div>

            <Link
              href="#konsultasiya"
              onClick={(e) =>
                e.preventDefault() || navigateHash("#konsultasiya")
              }
              className="hidden rounded-full border px-3 py-1.5 text-sm hover:bg-gray-50 md:inline-block"
            >
              {t("consultation")}
            </Link>

            <Link
              href="/appointment"
              className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              {t("openCompany")}
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Sidebar (mobil) */}
      <Sidebar
        open={openSidebar}
        onClose={() => setOpenSidebar(false)}
        navigateHash={navigateHash}
        locale={currentLocale}
        onChangeLocale={handleLanguageChange}
      />
    </>
  );
}

function NavLink({ href, children, onClick }) {
  return (
    <motion.a
      href={href}
      onClick={onClick}
      whileHover={{ y: -1 }}
      className="rounded-full px-3 py-2 text-sm hover:bg-gray-100"
    >
      {children}
    </motion.a>
  );
}
