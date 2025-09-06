"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Twitter,
  MessageCircle,
} from "lucide-react";
import { useTranslations } from "next-intl";

export default function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-100 bg-white">
      {/* Üst badge şeridi (GENİŞ) */}
      <section className="mx-auto w-full max-w-7xl px-6">
        <div className="flex flex-wrap items-center gap-3 py-6 text-sm text-gray-600">
          <Badge>{t("badgePrivacy")}</Badge>
          <Badge>{t("badgeSupport")}</Badge>
          <Badge>{t("badgePricing")}</Badge>
        </div>
      </section>

      {/* Ana grid (GENİŞ) */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.35 }}
        className="mx-auto w-full max-w-7xl px-6 pb-12"
      >
        <div className="grid gap-12 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2">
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
              <span className="text-lg font-semibold">{t("brandName")}</span>
            </div>
            <p className="mt-3 text-sm text-gray-600">{t("brandDesc")}</p>
          </div>

          {/* Company */}
          <div>
            <FooterTitle>{t("companyTitle")}</FooterTitle>
            <ul className="space-y-2 text-sm">
              <Li href="/">{t("nav.home")}</Li>
              <Li href="/blog">{t("nav.blog")}</Li>
              <Li href="/contact">{t("nav.contact")}</Li>
              <Li href="#">{t("nav.privacy")}</Li>
              <Li href="#">{t("nav.terms")}</Li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <FooterTitle>{t("contactTitle")}</FooterTitle>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-red-600" />
                <a
                  className="hover:underline"
                  href="mailto:info@globalchina.com"
                >
                  malakmehraliyeva@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-red-600" />
                <a className="hover:underline" href="tel:+8613800000000">
                  +994706238142
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-red-600" />
                <span>{t("location")}</span>
              </li>
            </ul>

            <div className="mt-4 flex items-center gap-3 text-gray-500">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full p-2 hover:bg-red-50 hover:text-red-700"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full p-2 hover:bg-red-50 hover:text-red-700"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://wa.me/000"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full p-2 hover:bg-red-50 hover:text-red-700"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-6 text-sm text-gray-500 md:flex-row">
          <span>{t("copyright", { year })}</span>
          <div className="flex items-center gap-4">
            <Link className="hover:text-red-700 hover:underline" href="#">
              {t("bottom.privacy")}
            </Link>
            <Link className="hover:text-red-700 hover:underline" href="#">
              {t("bottom.cookies")}
            </Link>
            <Link className="hover:text-red-700 hover:underline" href="#">
              {t("bottom.terms")}
            </Link>
          </div>
        </div>
      </motion.section>
    </footer>
  );
}

/* --- tiny atoms --- */
function FooterTitle({ children }) {
  return (
    <h4 className="mb-3 text-sm font-semibold text-gray-900">{children}</h4>
  );
}
function Li({ href, children }) {
  return (
    <li>
      <Link
        href={href}
        className="text-gray-600 hover:text-red-700 hover:underline"
      >
        {children}
      </Link>
    </li>
  );
}
function Badge({ children }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-3 py-1 text-red-700">
      <svg width="14" height="14" viewBox="0 0 24 24" className="opacity-80">
        <circle cx="12" cy="12" r="10" fill="currentColor" />
      </svg>
      <span className="text-xs">{children}</span>
    </span>
  );
}
