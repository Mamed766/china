"use client";

import { motion } from "framer-motion";
import { ShieldCheck, MessageCircle, BadgePercent } from "lucide-react";
import { useTranslations } from "next-intl";

export default function TrustBar() {
  const t = useTranslations("trust");

  const ITEMS = [
    { Icon: ShieldCheck, text: t("privacy") },
    { Icon: MessageCircle, text: t("support") },
    { Icon: BadgePercent, text: t("tenders") },
  ];

  return (
    <section className="w-full ] border-t border-black/5">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="mx-auto max-w-7xl px-4 "
      >
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3">
          {ITEMS.map(({ Icon, text }, i) => (
            <li
              key={i}
              className={[
                "flex items-center justify-center sm:justify-start gap-2 text-[13.5px] text-gray-700",
                i > 0 ? "md:border-l md:border-black/5 md:pl-6" : "",
              ].join(" ")}
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E7000B]/15 text-[#E7000B]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="leading-normal">{text}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
