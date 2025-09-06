"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

export default function ConsultationPlans({
  ctaHref = "#konsultasiya-form",
  ctaText,
  subtitle,
}) {
  const t = useTranslations("consultation");

  // Planlar
  const BASE_PLANS = useMemo(
    () => [
      {
        title: t("plans.plan1.title"),
        usd: 140,
        azn: 240,
        duration: t("plans.plan1.duration"),
        desc: t("plans.plan1.desc"),
      },
      {
        title: t("plans.plan2.title"),
        usd: 230,
        azn: 390,
        duration: t("plans.plan2.duration"),
        desc: t("plans.plan2.desc"),
      },
      {
        title: t("plans.plan3.title"),
        usd: 50,
        azn: 85,
        duration: t("plans.plan3.duration"),
        desc: t("plans.plan3.desc"),
      },
    ],
    [t]
  );

  // yalnız usd:50 & azn:85 olanı populyar et
  const PLANS = useMemo(
    () =>
      BASE_PLANS.map((p) => ({
        ...p,
        popular: p.usd === 50 && p.azn === 85,
      })),
    [BASE_PLANS]
  );

  // Populyar planı ortada göstər (öncə digərlərini, ortada populyar, sonra qalan)
  const SORTED_PLANS = useMemo(() => {
    const others = PLANS.filter((p) => !p.popular);
    const popular = PLANS.find((p) => p.popular);
    if (!popular) return PLANS;
    return [others[0], popular, others[1]];
  }, [PLANS]);

  const heading = t("heading");
  const sub = subtitle ?? t("subtitle");
  const cta = ctaText ?? t("ctaText");
  const popularBadge = t("popularBadge");
  const nf = (n) => Intl.NumberFormat("en-US").format(n);

  return (
    <section
      id="konsultasiya"
      className="w-full border-t border-black/5 scroll-mt-28 md:scroll-mt-32"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
        {/* Heading */}
        <div className="text-center mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold">{heading}</h2>
          <p className="mt-1 text-sm text-gray-600">{sub}</p>
        </div>

        {/* Grid */}
        <motion.ul
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5"
        >
          {SORTED_PLANS.map((p, idx) => (
            <motion.li
              key={idx}
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className={[
                "relative rounded-3xl bg-white p-5 ring-1 shadow-[0_6px_24px_rgba(0,0,0,0.06)]",
                p.popular ? "ring-[#E7000B] ring-2" : "ring-gray-100",
                "min-h-[260px] sm:min-h-[280px] lg:min-h-[300px] max-h-[360px]",
              ].join(" ")}
            >
              {p.popular && (
                <span className="absolute right-3 top-3 rounded-full bg-[#E7000B]/10 px-2.5 py-1 text-[11px] font-medium text-[#E7000B]">
                  {popularBadge}
                </span>
              )}

              <div className="flex h-full flex-col">
                {/* Title */}
                <h3
                  className="
                    text-[15px] font-semibold leading-6 max-w-[300px]
                    overflow-hidden [display:-webkit-box]
                    [-webkit-line-clamp:2] [-webkit-box-orient:vertical]
                    min-h-[48px]
                  "
                >
                  {p.title}
                </h3>

                {/* Price */}
                <div className="mt-2 flex items-baseline gap-1 min-h-[32px]">
                  <span className="text-2xl font-extrabold">
                    {"$"}
                    {nf(p.usd)} <span className="mx-1">/</span> {"₼"}
                    {nf(p.azn)}
                  </span>
                  <span className="text-sm text-gray-500">/ {p.duration}</span>
                </div>

                {/* Desc */}
                <ul className="mt-2 text-[13.5px] text-gray-700">
                  <li className="flex items-start gap-2">
                    <BadgeCheck className="mt-0.5 h-4 w-4 text-[#E7000B]" />
                    <span
                      className="
                        overflow-hidden [display:-webkit-box]
                        [-webkit-line-clamp:3] [-webkit-box-orient:vertical]
                        leading-relaxed
                        block min-h-[72px]
                      "
                    >
                      {p.desc}
                    </span>
                  </li>
                </ul>

                {/* CTA */}
                <Link
                  href={"/appointment"}
                  className="mt-auto inline-flex items-center justify-center rounded-full bg-[#E7000B] px-5 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  {cta}
                </Link>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
