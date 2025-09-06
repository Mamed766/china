"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";

// UI helpers
function Label({ children }) {
  return <span className="block text-sm text-gray-600 mb-1">{children}</span>;
}
function Input(props) {
  return (
    <input
      {...props}
      className={
        "w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500/60 transition " +
        (props.className || "")
      }
    />
  );
}
function Textarea(props) {
  return (
    <textarea
      {...props}
      className={
        "w-full min-h-[140px] rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500/60 transition " +
        (props.className || "")
      }
    />
  );
}

const initial = {
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export default function ContactPage() {
  const t = useTranslations("contact");

  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState({ type: "", message: "", id: null });
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [robot, setRobot] = useState(""); // honeypot

  const apiBase = process.env.NEXT_PUBLIC_API;

  const emailOk = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim().toLowerCase()),
    [form.email]
  );

  const canSend = useMemo(() => {
    if (!form.fullName.trim() || form.fullName.trim().length < 2) return false;
    if (!emailOk) return false;
    if (!form.subject.trim() || form.subject.trim().length < 2) return false;
    if (!form.message.trim() || form.message.trim().length < 5) return false;
    return !loading;
  }, [form, emailOk, loading]);

  const onChange = (k) => (e) =>
    setForm((s) => ({ ...s, [k]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSend) return;
    if (robot) return;
    try {
      setResult({ type: "", message: "", id: null });
      setLoading(true);
      setShowSkeleton(true);

      const res = await fetch(`${apiBase}/api/v4/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || t("error"));
      }
      setResult({ type: "success", message: t("success"), id: data?.data?.id });
      setForm(initial);
    } catch (err) {
      setResult({ type: "error", message: err.message || t("error") });
    } finally {
      setTimeout(() => setShowSkeleton(false), 400);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[72vh] bg-white">
      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-10 md:pt-14">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="grid gap-8 md:grid-cols-2"
        >
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
              {t("tag")}
            </span>
            <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
              {t("titlePrefix")}{" "}
              <span className="text-red-600 underline decoration-red-600/30">
                {t("titleEmphasis")}
              </span>
            </h1>
            <p className="max-w-[42ch] text-gray-600">{t("desc")}</p>

            <div className="flex flex-wrap gap-3 pt-2 text-sm text-gray-500">
              <Badge text={t("badgePrivacy")} />
              <Badge text={t("badgeSupport")} />
              <Badge text={t("badgePricing")} />
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.35 }}
            className="md:pl-6"
          >
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-[0_8px_40px_-20px_rgba(0,0,0,0.25)]">
              <AnimatePresence mode="wait">
                {showSkeleton ? (
                  <FormSkeleton key="skeleton" />
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {/* Honeypot */}
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={robot}
                      onChange={(e) => setRobot(e.target.value)}
                      className="hidden"
                    />

                    <div>
                      <Label>{t("fullName")}</Label>
                      <Input
                        placeholder={t("placeholderName")}
                        value={form.fullName}
                        onChange={onChange("fullName")}
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <Label>{t("email")}</Label>
                        <Input
                          type="email"
                          placeholder={t("placeholderEmail")}
                          value={form.email}
                          onChange={onChange("email")}
                        />
                        {!emailOk && form.email && (
                          <p className="mt-1 text-xs text-red-600">
                            {t("invalidEmail")}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>{t("phone")}</Label>
                        <Input
                          type="tel"
                          placeholder={t("placeholderPhone")}
                          value={form.phone}
                          onChange={onChange("phone")}
                        />
                      </div>
                    </div>

                    <div>
                      <Label>{t("subject")}</Label>
                      <Input
                        placeholder={t("placeholderSubject")}
                        value={form.subject}
                        onChange={onChange("subject")}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <Label>{t("message")}</Label>
                        <span className="text-xs text-gray-400">
                          {form.message.length}/4000
                        </span>
                      </div>
                      <Textarea
                        maxLength={4000}
                        placeholder={t("placeholderMessage")}
                        value={form.message}
                        onChange={onChange("message")}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <p className="text-xs text-gray-500">
                        {t("policyBefore")}{" "}
                        <a
                          className="text-red-600 underline"
                          href="/privacy"
                          target="_blank"
                        >
                          {t("policyLink")}
                        </a>
                        .
                      </p>
                      <button
                        type="submit"
                        disabled={!canSend}
                        className={
                          "inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition " +
                          (canSend
                            ? "bg-red-600 text-white hover:bg-red-700"
                            : "bg-gray-200 text-gray-500 cursor-not-allowed")
                        }
                      >
                        {loading && <Dotting />}
                        {loading ? t("sending") : t("send")}
                      </button>
                    </div>

                    <AnimatePresence>
                      {result.type && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className={
                            "mt-3 rounded-2xl border px-4 py-3 text-sm " +
                            (result.type === "success"
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-red-200 bg-red-50 text-red-700")
                          }
                        >
                          {result.message}
                          {result.type === "success" && result.id ? (
                            <span className="ml-2 text-xs text-gray-500">
                              #{result.id}
                            </span>
                          ) : null}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Bottom metrics */}
      <section className="mx-auto mt-14 w-full max-w-6xl px-5 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.35 }}
          className="grid gap-4 sm:grid-cols-3"
        >
          <InfoCard title="40+" subtitle={t("metricsCompanies")} />
          <InfoCard title="21 days" subtitle={t("metricsDays")} />
          <InfoCard title="4.9/5" subtitle={t("metricsSatisfaction")} />
        </motion.div>
      </section>
    </div>
  );
}

// --- Small UI atoms

function Badge({ text }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-3 py-1 text-red-700">
      <svg width="14" height="14" viewBox="0 0 24 24" className="opacity-80">
        <circle cx="12" cy="12" r="10" fill="currentColor" />
      </svg>
      <span className="text-xs">{text}</span>
    </span>
  );
}

function InfoCard({ title, subtitle }) {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-[0_8px_40px_-24px_rgba(0,0,0,0.25)]">
      <div className="text-2xl font-semibold">{title}</div>
      <div className="text-gray-500">{subtitle}</div>
    </div>
  );
}

// loading skeleton
function FormSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-5 w-28 rounded-md bg-gray-200" />
      <div className="h-11 w-full rounded-2xl bg-gray-200" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="h-5 w-16 rounded-md bg-gray-200" />
          <div className="h-11 w-full rounded-2xl bg-gray-200" />
        </div>
        <div className="space-y-2">
          <div className="h-5 w-16 rounded-md bg-gray-200" />
          <div className="h-11 w-full rounded-2xl bg-gray-200" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-5 w-12 rounded-md bg-gray-200" />
        <div className="h-11 w-full rounded-2xl bg-gray-200" />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="h-5 w-14 rounded-md bg-gray-200" />
          <div className="h-4 w-10 rounded-md bg-gray-200" />
        </div>
        <div className="h-36 w-full rounded-2xl bg-gray-200" />
      </div>
      <div className="flex items-center justify-between">
        <div className="h-4 w-48 rounded-md bg-gray-200" />
        <div className="h-10 w-36 rounded-full bg-gray-200" />
      </div>
    </div>
  );
}

function Dotting() {
  return (
    <svg
      className="-ml-1 mr-1 h-4 w-4"
      viewBox="0 0 120 30"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
    >
      <circle cx="15" cy="15" r="15">
        <animate
          attributeName="opacity"
          from="0"
          to="1"
          dur="0.8s"
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="60" cy="15" r="15" opacity="0.3">
        <animate
          attributeName="opacity"
          from="0.3"
          to="1"
          dur="0.8s"
          begin="0.2s"
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="105" cy="15" r="15" opacity="0.3">
        <animate
          attributeName="opacity"
          from="0.3"
          to="1"
          dur="0.8s"
          begin="0.4s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}
