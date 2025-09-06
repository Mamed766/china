"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

export default function Sidebar({
  open,
  onClose,
  navigateHash,
  locale,
  onChangeLocale,
}) {
  const t = useTranslations("header");
  const [servicesOpen, setServicesOpen] = useState(false);
  const router = useRouter();

  const SERVICES = useMemo(
    () => [
      { label: t("dropdown.companyFormation"), href: "#sirket-acilisi" },
      { label: t("dropdown.accountingLegal"), href: "#muhasibat-huquq" },
      { label: t("dropdown.licenses"), href: "#lisenziyalar" },
      { label: t("dropdown.bankAccount"), href: "#bank-hesabi" },
      { label: t("dropdown.productSourcing"), href: "#mehsul-tapilmasi" },
      { label: t("dropdown.factoryTours"), href: "#zavod-turlari" },
      { label: t("dropdown.translation"), href: "#tercume-xidmeti" },
    ],
    [t]
  );

  const go = (hash) => {
    onClose?.();
    navigateHash?.(hash);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* Panel */}
          <motion.aside
            className="fixed left-0 top-0 z-50 h-full w-[86%] max-w-[360px] bg-white border-r"
            initial={{ x: -24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -24, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 h-16 border-b">
              <div className="flex items-center gap-2">
                <span className="inline-block h-6 w-6 rounded-full bg-red-600" />
                <div className="leading-tight">
                  <span className="block text-sm font-semibold tracking-wide">
                    GLOBAL CHINA
                  </span>
                  <span className="block text-[10px] text-gray-500 -mt-0.5">
                    BUSINESS SERVICES
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Close sidebar"
                className="rounded-full p-2 hover:bg-gray-100"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="h-5 w-5"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 8.586 4.293 2.879 2.879 4.293 8.586 10l-5.707 5.707 1.414 1.414L10 11.414l5.707 5.707 1.414-1.414L11.414 10l5.707-5.707-1.414-1.414L10 8.586z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="px-3 py-3 flex flex-col gap-2">
              {/* Language */}

              {/* Links */}
              <button
                onClick={() => router.push("/")}
                className="w-full text-left rounded-xl px-3 py-2 hover:bg-gray-50"
              >
                {t("home")}
              </button>

              {/* Services (collapsible) */}
              <div className="rounded-xl">
                <button
                  onClick={() => setServicesOpen((s) => !s)}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2 hover:bg-gray-50"
                >
                  <span>{t("services")}</span>
                  <svg
                    className={`h-4 w-4 transition-transform ${
                      servicesOpen ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.06l3.71-3.83a.75.75 0 1 1 1.08 1.04l-4.25 4.39a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06z" />
                  </svg>
                </button>

                <AnimatePresence initial={false}>
                  {servicesOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-1 flex flex-col">
                        {SERVICES.map((s) => (
                          <button
                            key={s.href}
                            onClick={() => go(s.href)}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={() => router.push("/blog")}
                className="w-full text-left rounded-xl px-3 py-2 hover:bg-gray-50"
              >
                {t("blog")}
              </button>

              <button
                onClick={() => router.push("/appointment")}
                className="w-full text-left rounded-xl px-3 py-2 hover:bg-gray-50"
              >
                {t("appointment")}
              </button>

              <button
                onClick={() => router.push("/contact")}
                className="w-full text-left rounded-xl px-3 py-2 hover:bg-gray-50"
              >
                {t("contact")}
              </button>

              {/* CTAs */}
              <div className="mt-2 grid grid-cols-1 gap-2">
                <button
                  onClick={() => go("#konsultasiya")}
                  className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50"
                >
                  {t("consultation")}
                </button>
                <button
                  onClick={() => go("#sirket-ac")}
                  className="rounded-xl bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  {t("openCompany")}
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
