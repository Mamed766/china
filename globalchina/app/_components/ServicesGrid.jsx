"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Building2,
  Search,
  Landmark,
  FileCheck2,
  ReceiptText,
  Scale,
  Factory,
  BriefcaseBusiness,
  MessageSquareText,
  ShoppingBag,
  ChevronRight,
} from "lucide-react";
import { useTranslations } from "next-intl";

// icon + key xəritəsi
const ITEM_MAP = [
  { key: "companySupport", Icon: Building2 },
  { key: "productFactory", Icon: Search },
  { key: "bankAccount", Icon: Landmark },
  { key: "licenses", Icon: FileCheck2 },
  { key: "accountingVat", Icon: ReceiptText }, // #muhasibat-huquq
  { key: "legalSupport", Icon: Scale },
  { key: "customProduction", Icon: Factory },
  { key: "factoryTours", Icon: BriefcaseBusiness },
  { key: "translation", Icon: MessageSquareText },
  { key: "ecommerce", Icon: ShoppingBag },
];

// dropdown-lardakı hash-larla 1:1 eyni
const ANCHORS = {
  companySupport: "sirket-acilisi",
  accountingVat: "muhasibat-huquq",
  licenses: "lisenziyalar",
  bankAccount: "bank-hesabi",
  productFactory: "mehsul-tapilmasi",
  factoryTours: "zavod-turlari",
  translation: "tercume-xidmeti",
  legalSupport: "huquqi-destek",
  customProduction: "ferdi-istehsalat",
  ecommerce: "e-ticaret-magaza",
};

export default function ServicesGrid({ consultHref = "#konsultasiya" }) {
  const t = useTranslations("servicesGrid");

  // “Daha çox” klikində konsultasiya bölməsinə yumşaq sürüşdür
  const goConsultation = (e) => {
    e.preventDefault();
    if (typeof document === "undefined") return;
    const el = document.querySelector(consultHref);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="xidmetler" className="w-full border-t border-black/5">
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
        <div className="text-center mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold">{t("heading")}</h2>
        </div>

        <motion.ul
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5"
        >
          {ITEM_MAP.map(({ key, Icon }) => (
            <motion.li
              key={key}
              id={ANCHORS[key]}
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="
                scroll-mt-28 md:scroll-mt-32
                rounded-3xl bg-white p-5 shadow-[0_6px_24px_rgba(0,0,0,0.06)] ring-1 ring-gray-100
                min-h-[160px] sm:min-h-[160px] lg:min-h-[160px] max-h-[160px]
              "
            >
              <div className="flex h-full items-start gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E7000B]/10 text-[#E7000B]">
                  <Icon className="h-4 w-4" />
                </span>

                <div className="min-w-0 flex h-full flex-col">
                  <h3 className="text-[15px] font-semibold leading-6">
                    {t(`items.${key}.title`)}
                  </h3>

                  <p
                    className="
                    mt-1 text-[13.5px] leading-relaxed text-gray-600 overflow-hidden
                    [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical]
                  "
                  >
                    {t(`items.${key}.desc`)}
                  </p>

                  {/* Daha çox → konsultasiya scroll */}
                  <Link
                    href={consultHref}
                    onClick={goConsultation}
                    className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-[#E7000B] hover:text-red-700"
                  >
                    {t("more")}
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
