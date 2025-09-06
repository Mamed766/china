"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";

export default function ServicesDropdown({ onNavigate }) {
  const t = useTranslations("header");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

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

  useEffect(() => {
    function onDocClick(e) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const openMenu = () => setOpen(true);
  const closeMenu = () => setOpen(false);
  const toggleMenu = () => setOpen((s) => !s);

  const handleItemClick = (hash) => {
    closeMenu();
    if (typeof onNavigate === "function") onNavigate(hash);
  };

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={openMenu}
      onMouseLeave={closeMenu}
    >
      <button
        type="button"
        onClick={toggleMenu}
        className="inline-flex items-center text-[13.5px] gap-1 px-3 py-2 rounded-full hover:bg-gray-100 transition"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {t("services")}
        <svg
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.06l3.71-3.83a.75.75 0 1 1 1.08 1.04l-4.25 4.39a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06z" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            role="menu"
            className="absolute left-0 top-full z-50 mt-2 w-[320px] rounded-2xl bg-white p-2 shadow-[0_0_12px_rgba(231,0,11,0.25)]"
          >
            {SERVICES.map((item) => (
              <button
                key={item.href}
                onClick={() => handleItemClick(item.href)}
                className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#E7000B]/10 transition"
                role="menuitem"
              >
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
