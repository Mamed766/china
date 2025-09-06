"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Building2,
  Landmark,
  ShieldCheck,
  Scale,
  Factory,
  ChevronRight,
} from "lucide-react";
import { useTranslations } from "next-intl";

export default function HeroPrimary() {
  const t = useTranslations("hero");

  // helper: smooth-scroll to a selector
  const smoothGo = (e, selector) => {
    e.preventDefault();
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // “Bütün xidmətlərə bax”
  const goServices = (e) => smoothGo(e, "#xidmetler");
  // “Konsultasiya al”
  const goConsult = (e) => smoothGo(e, "#konsultasiya");
  // “Şirkət aç” (öz bölmən üçün id ver: #sirket-ac)
  const goOpenCompany = (e) => smoothGo(e, "#sirket-ac");

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:py-12 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="grid gap-8 md:grid-cols-12"
      >
        {/* LEFT */}
        <div className="md:col-span-7 flex flex-col gap-5">
          {/* top meta line */}
          <div className="flex justify-center sm:justify-start">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[13px] text-gray-600 shadow-[0_2px_10px_rgba(0,0,0,0.06)] ring-1 ring-gray-100">
              <span className="h-2 w-2 rounded-full bg-[#E7000B]" />
              {t("meta")}
            </span>
          </div>

          {/* title */}
          <h1 className="text-center sm:text-left text-[28px] sm:text-4xl md:text-5xl font-bold leading-[1.15]">
            {t("title.before")}
            <span className="text-[#E7000B]">{t("title.highlight")}</span>
            {t("title.after")}
          </h1>

          {/* subtitle */}
          <p className="mx-auto sm:mx-0 max-w-2xl text-center sm:text-left text-gray-600 text-base md:text-lg leading-relaxed">
            {t("subtitle")}
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center sm:justify-start gap-3">
            <Link
              href="/appointment"
              className="w-full sm:w-auto rounded-full bg-[#E7000B] px-5 py-2.5 text-white text-sm font-medium hover:bg-red-700 transition text-center"
            >
              {t("cta.open")}
            </Link>
            <Link
              href="#konsultasiya"
              onClick={goConsult}
              className="w-full sm:w-auto rounded-full border px-5 py-2.5 text-sm hover:bg-gray-50 transition text-center"
            >
              {t("cta.consult")}
            </Link>
          </div>

          {/* stats */}
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard title={t("stats.one.value")} desc={t("stats.one.desc")} />
            <StatCard title={t("stats.two.value")} desc={t("stats.two.desc")} />
            <StatCard
              title={t("stats.three.value")}
              desc={t("stats.three.desc")}
            />
            <StatCard
              title={t("stats.four.value")}
              desc={t("stats.four.desc")}
            />
          </div>
        </div>

        {/* RIGHT CARD */}
        <motion.aside
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, delay: 0.05 }}
          className="md:col-span-5"
        >
          <div className="mx-auto md:mx-0 max-w-[560px] rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.08)] ring-1 ring-gray-100">
            {/* logo + title */}
            <div className="mb-4 flex items-center gap-3">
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
                <div className="text-sm font-semibold">Global China</div>
                <div className="text-[10px] tracking-wide text-[#E7000B]">
                  BUSINESS SERVICES
                </div>
              </div>
            </div>

            {/* services list */}
            <ul className="space-y-2.5">
              <ServiceItem
                icon={<Building2 className="h-4 w-4" />}
                text={t("services.companyBank")}
              />
              <ServiceItem
                icon={<Scale className="h-4 w-4" />}
                text={t("services.licensesCustoms")}
              />
              <ServiceItem
                icon={<ShieldCheck className="h-4 w-4" />}
                text={t("services.accountingVat")}
              />
              <ServiceItem
                icon={<Landmark className="h-4 w-4" />}
                text={t("services.legalSupport")}
              />
              <ServiceItem
                icon={<Factory className="h-4 w-4" />}
                text={t("services.productFactory")}
              />
            </ul>

            {/* view all */}
            <div className="mt-3 flex justify-center md:justify-start">
              <Link
                href="#xidmetler"
                onClick={goServices}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#E7000B] hover:text-red-700"
              >
                {t("viewAll")}
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.aside>
      </motion.div>
    </section>
  );
}

/* — helpers — */

function StatCard({ title, desc }) {
  return (
    <div className="rounded-2xl bg-white px-4 py-3 text-center shadow-[0_4px_16px_rgba(0,0,0,0.06)] ring-1 ring-gray-100 min-h-[84px] flex flex-col items-center justify-center">
      <div className="text-base sm:text-lg font-bold leading-none">{title}</div>
      <div className="mt-1 text-[12px]  text-gray-600 leading-relaxed">
        {desc}
      </div>
    </div>
  );
}

function ServiceItem({ icon, text }) {
  return (
    <li className="group flex items-start gap-3 rounded-xl px-2 py-2 hover:bg-[#E7000B]/5 transition">
      <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E7000B]/10 text-[#E7000B] shrink-0">
        {icon}
      </span>
      <span className="text-[13.5px] leading-5 text-gray-800">{text}</span>
    </li>
  );
}
