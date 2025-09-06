"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import api from "../../utils/api"; // lazım olsa '@/app/utils/api' istifadə et

/* ---- asset helper ---- */
const ASSET_BASE =
  typeof process !== "undefined" ? process.env.NEXT_PUBLIC_API || "" : "";
const toAssetUrl = (p = "") => {
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  if (p.startsWith("blob:")) return p;
  return `${ASSET_BASE}${p.startsWith("/") ? "" : "/"}${p}`;
};

/* ---- dili pathname-dən seç ---- */
const keysFromPath = (pathname = "") => {
  const seg = (pathname.split("/")[1] || "").toLowerCase();
  const isAZ = seg.startsWith("az");
  const isEN = seg.startsWith("en");
  const isZH =
    seg === "zh" ||
    seg === "zh-cn" ||
    seg === "cn" ||
    seg === "zhcn" ||
    seg === "zh_cn";
  if (isAZ) return { t: "titleAZ", d: "descriptionAZ" };
  if (isEN) return { t: "titleEN", d: "descriptionEN" };
  if (isZH) return { t: "titleCN", d: "descriptionCN" };
  return { t: "titleEN", d: "descriptionEN" };
};

/* ---- helper: HTML olub-olmadığını yoxla ---- */
const isLikelyHtml = (s = "") => /<\/?[a-z][\s\S]*>/i.test(s);

/* ---- çox sadə təhlükəsizlik: script və on* atributlarını sil ---- */
const sanitizeBasic = (html = "") => {
  if (!html) return "";
  // remove <script>...</script>
  let out = html.replace(
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    ""
  );
  // remove on*="..." and on*='...'
  out = out.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, "");
  // remove javascript: in href/src
  out = out.replace(/\s(href|src)\s*=\s*([`'"])\s*javascript:[\s\S]*?\2/gi, "");
  return out;
};

export default function BlogDetailPage() {
  const { id } = useParams(); // dynamic route id
  const pathname = usePathname();
  const router = useRouter();

  const { t: titleKey, d: descKey } = useMemo(
    () => keysFromPath(pathname || ""),
    [pathname]
  );

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOne = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/blogs/${id}`);
      const blog = data?.blog || data?.data || data;
      setItem(blog || null);
    } catch (e) {
      console.error(e);
      setItem(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchOne();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const title =
    item?.[titleKey] || item?.titleAZ || item?.titleEN || item?.titleCN || "—";
  const desc =
    item?.[descKey] ||
    item?.descriptionAZ ||
    item?.descriptionEN ||
    item?.descriptionCN ||
    "";

  return (
    <div className="min-h-screen bg-white">
      {/* üst header */}
      <div className="border-b">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <button
            onClick={() =>
              router.push(pathname.replace(/\/blog\/.+$/, "/blog"))
            }
            className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-900 hover:shadow-sm transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* skeleton */}
        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="h-8 w-3/4 bg-gray-100 rounded" />
            <div className="aspect-[16/9] w-full bg-gray-100 rounded-2xl" />
            <div className="h-4 w-full bg-gray-100 rounded" />
            <div className="h-4 w-5/6 bg-gray-100 rounded" />
            <div className="h-4 w-4/6 bg-gray-100 rounded" />
          </div>
        )}

        {!loading && !item && (
          <div className="text-center text-gray-500 py-20">Tapılmadı.</div>
        )}

        {!loading && item && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
              {title}
            </h1>

            <div className="text-sm text-gray-500">
              {item?.createdAt
                ? new Date(item.createdAt).toLocaleDateString()
                : ""}
            </div>

            {/* cover image */}
            {item?.image && (
              <div className="overflow-hidden rounded-2xl border border-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={toAssetUrl(item.image)}
                  alt={title}
                  className="w-full aspect-[16/9] object-cover"
                />
              </div>
            )}

            {/* content */}
            <div className="rich-body whitespace-pre-wrap break-words leading-7 text-gray-800">
              {desc ? (
                isLikelyHtml(desc) ? (
                  <div
                    // Bold/Italic/Font size kimi HTML-ləri qoruyuruq
                    dangerouslySetInnerHTML={{ __html: sanitizeBasic(desc) }}
                  />
                ) : (
                  // Düz mətn: boşluq və \n saxlanılır
                  <div>{desc}</div>
                )
              ) : (
                <p className="text-gray-600">Məzmun tezliklə əlavə olunacaq.</p>
              )}
            </div>

            {/* local styles only for content */}
            <style jsx>{`
              .rich-body :global(img) {
                max-width: 100%;
                height: auto;
                border-radius: 12px;
              }
              .rich-body :global(table) {
                width: 100%;
                border-collapse: collapse;
                border: 1px solid #e5e7eb;
                border-radius: 12px;
                overflow: hidden;
              }
              .rich-body :global(th),
              .rich-body :global(td) {
                border: 1px solid #e5e7eb;
                padding: 8px 10px;
              }
              .rich-body :global(blockquote) {
                margin: 0;
                padding-left: 12px;
                border-left: 3px solid #e5e7eb;
                color: #4b5563;
              }
              /* ExecCommand-in <font size=".."> çıxdılarını çox da pozmuruq */
              .rich-body :global(font[size="1"]) {
                font-size: 0.75rem;
              }
              .rich-body :global(font[size="2"]) {
                font-size: 0.875rem;
              }
              .rich-body :global(font[size="3"]) {
                font-size: 1rem;
              }
              .rich-body :global(font[size="4"]) {
                font-size: 1.125rem;
              }
              .rich-body :global(font[size="5"]) {
                font-size: 1.25rem;
              }
              .rich-body :global(font[size="6"]) {
                font-size: 1.5rem;
              }
              .rich-body :global(font[size="7"]) {
                font-size: 1.875rem;
              }
              /* Para aralıqları */
              .rich-body :global(p),
              .rich-body :global(div) {
                margin: 0.5rem 0;
              }
            `}</style>
          </motion.div>
        )}
      </div>
    </div>
  );
}
