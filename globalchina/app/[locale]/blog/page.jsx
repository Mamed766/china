"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import api from "../utils/api";

/* ---- asset helper ---- */
const ASSET_BASE =
  typeof process !== "undefined" ? process.env.NEXT_PUBLIC_API || "" : "";
const toAssetUrl = (p = "") => {
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  if (p.startsWith("blob:")) return p;
  return `${ASSET_BASE}${p.startsWith("/") ? "" : "/"}${p}`;
};

/* ---- locale -> model keys ---- */
const langKeysByLocale = (locale) => {
  const l = (locale || "").toLowerCase();
  if (l.startsWith("az")) return { t: "titleAZ", d: "descriptionAZ" };
  if (l.startsWith("en")) return { t: "titleEN", d: "descriptionEN" };
  if (l.startsWith("zh") || l.startsWith("cn"))
    return { t: "titleCN", d: "descriptionCN" };
  return { t: "titleEN", d: "descriptionEN" };
};

/* ---- description helpers: HTML -> safe text + truncate ---- */
const isLikelyHtml = (s = "") => /<\/?[a-z][\s\S]*>/i.test(s);

const decodeEntities = (txt = "") =>
  txt
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

const htmlToPlain = (html = "") => {
  if (!html) return "";
  let s = html;

  // remove scripts/styles entirely
  s = s.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
  s = s.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "");

  // line breaks for block-ish tags
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(
    /<\/(p|div|h[1-6]|li|ul|ol|blockquote|section|article)>/gi,
    "\n"
  );
  s = s.replace(/<li[^>]*>/gi, "• ");

  // strip remaining tags
  s = s.replace(/<[^>]+>/g, "");

  // decode common entities
  s = decodeEntities(s);

  // collapse whitespace/newlines to single spaces
  s = s
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return s;
};

const getSnippet = (value = "", maxChars = 160) => {
  const text = isLikelyHtml(value) ? htmlToPlain(value) : value || "";
  if (!text) return "";
  if (text.length <= maxChars) return text;

  const cut = text.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  const safe =
    lastSpace > Math.floor(maxChars * 0.5) ? cut.slice(0, lastSpace) : cut;
  return `${safe}…`;
};

export default function BlogListPage() {
  const locale = useLocale();
  const t = useTranslations("blogs");
  const router = useRouter();
  const { t: titleKey, d: descKey } = useMemo(
    () => langKeysByLocale(locale),
    [locale]
  );

  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(9);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initial, setInitial] = useState(true);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const fetchBlogs = async ({ reset = false } = {}) => {
    try {
      setLoading(true);
      const params = { page, limit };
      if (q.trim()) params.q = q.trim();

      const { data } = await api.get("/blogs", { params });
      const list = data?.blogs || data?.data || [];
      const newTotal = data?.pagination?.total ?? list.length;

      setTotal(newTotal);
      setItems((prev) => (reset ? list : [...prev, ...list]));
    } catch (e) {
      console.error(e);
      if (!reset) setItems((prev) => prev);
    } finally {
      setLoading(false);
      setInitial(false);
    }
  };

  useEffect(() => {
    fetchBlogs({ reset: page === 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const onSearchKey = (e) => {
    if (e.key === "Enter") {
      setPage(1);
      setItems([]);
      fetchBlogs({ reset: true });
    }
  };

  const goDetail = (id) => {
    router.push(`/${locale}/blog/${id}`);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            {t("title")}
          </h1>
          <p className="mt-2 text-gray-600">{t("subtitle")}</p>

          {/* Search */}
          <div className="mt-6 flex items-center gap-3">
            <div className="relative w-full md:max-w-md">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onSearchKey}
                placeholder={t("searchPlaceholder")}
                className="w-full rounded-2xl border border-gray-200 bg-white px-10 py-2 text-sm shadow-[0_1px_0_#0000000d_inset] focus:ring-4 focus:ring-red-500/10 focus:border-gray-300 transition"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            <button
              onClick={() => {
                setPage(1);
                setItems([]);
                fetchBlogs({ reset: true });
              }}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-900 hover:shadow-md transition"
            >
              {t("search")}
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto max-w-6xl px-4 py-10">
        {initial && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-200 bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-gray-100" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-3/4 bg-gray-100 rounded" />
                  <div className="h-3 w-full bg-gray-100 rounded" />
                  <div className="h-3 w-2/3 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!initial && items.length === 0 && (
          <div className="text-center text-gray-500 py-16">{t("empty")}</div>
        )}

        <AnimatePresence initial={false}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((b) => {
              const title =
                b[titleKey] || b.titleAZ || b.titleEN || b.titleCN || "—";
              const descRaw =
                b[descKey] ||
                b.descriptionAZ ||
                b.descriptionEN ||
                b.descriptionCN ||
                "";
              const snippet = getSnippet(descRaw, 50); // istəsən 120/140-a endir

              return (
                <motion.article
                  key={b._id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 22,
                    mass: 0.4,
                  }}
                  className="group rounded-2xl border border-gray-200 bg-white overflow-hidden hover:shadow-md transition"
                >
                  {/* image */}
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      onClick={() => goDetail(b._id)}
                      src={toAssetUrl(b.image)}
                      alt={title}
                      className="w-full aspect-[16/10] object-cover"
                      loading="lazy"
                    />
                  </div>

                  {/* content */}
                  <div className="p-4">
                    <h3 className="text-base font-semibold text-gray-900 line-clamp-2">
                      {title}
                    </h3>

                    {/* truncated description */}
                    {snippet && (
                      <p className="mt-2 text-sm text-gray-600">{snippet}</p>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {b.createdAt
                          ? new Date(b.createdAt).toLocaleDateString()
                          : ""}
                      </span>

                      <button
                        onClick={() => goDetail(b._id)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium text-red-600 border-red-200 hover:bg-red-50 transition`}
                      >
                        {t("readMore")}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </AnimatePresence>

        {/* Load more */}
        {items.length > 0 && page < totalPages && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={loading}
              className="rounded-2xl bg-red-600 text-white px-6 py-2 text-sm font-semibold hover:bg-red-700 disabled:opacity-60 transition"
            >
              {loading ? t("loading") : t("loadMore")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
