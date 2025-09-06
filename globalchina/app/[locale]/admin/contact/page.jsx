"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import adminApi from "../../utils/adminApi";

/** ======================
 *  Page
 *  ====================== */
export default function AdminContactMessagesPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null); // detay için
  const [detailLoading, setDetailLoading] = useState(false);

  // debounce
  const debRef = useRef(null);
  const q = useMemo(() => search.trim(), [search]);

  // Listeyi çek
  useEffect(() => {
    setLoading(true);
    setShowSkeleton(true);
    setError("");

    if (debRef.current) clearTimeout(debRef.current);
    debRef.current = setTimeout(async () => {
      try {
        const params = {
          page: String(pagination.page),
          limit: String(pagination.limit),
        };
        if (q) params.search = q;

        // >>> adminApi ile GET
        const { data } = await adminApi.get("/contact", { params });

        if (!data?.success) {
          throw new Error(data?.message || "Liste alinamadi");
        }
        setItems(data.data || []);
        setPagination((p) => ({
          ...p,
          page: data.pagination?.page || 1,
          limit: data.pagination?.limit || p.limit,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0,
        }));
      } catch (e) {
        setError(e.message || "Sunucu hatasi");
        setItems([]);
        setPagination((p) => ({ ...p, total: 0, pages: 0 }));
      } finally {
        setLoading(false);
        setTimeout(() => setShowSkeleton(false), 250);
      }
    }, 300);

    return () => clearTimeout(debRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, pagination.page, pagination.limit]);

  function gotoPage(n) {
    setPagination((p) => ({
      ...p,
      page: Math.max(1, Math.min(n, p.pages || 1)),
    }));
  }

  // Detayı çek (GET /contact/:id)
  async function openDetail(msg) {
    setSelected(null);
    setDetailLoading(true);
    try {
      const { data } = await adminApi.get(`/contact/${msg._id}`);
      if (!data?.success) throw new Error(data?.message || "Detay alinamadi");
      setSelected(data.data || msg);
    } catch (e) {
      setSelected({ ...msg, _error: e.message || "Detay hatasi" });
    } finally {
      setDetailLoading(false);
    }
  }
  return (
    <div className="min-h-[80vh] bg-white">
      {/* Header */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">
              Gələn <span className="text-red-600">Mesajlar</span>
            </h1>
            <p className="text-gray-500">Əlaqə formundan gələn mesajlar.</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-[260px]">
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  gotoPage(1);
                }}
                placeholder="Axtar"
                className="w-full rounded-2xl border border-gray-200 px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500/60"
              />
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="M21 21l-3.5-3.5"></path>
              </svg>
            </div>

            <select
              value={pagination.limit}
              onChange={(e) =>
                setPagination((p) => ({
                  ...p,
                  limit: Number(e.target.value),
                  page: 1,
                }))
              }
              className="rounded-2xl border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500/60"
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}/səhifə
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Table */}
      <section className="mx-auto mt-6 w-full max-w-6xl px-5 pb-12">
        <div className="rounded-3xl border border-gray-100 bg-white p-4 shadow-[0_8px_40px_-20px_rgba(0,0,0,0.25)]">
          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
              {error}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500">
                    <Th>Ad Soyad</Th>
                    <Th>Email</Th>
                    <Th>Telefon</Th>
                    <Th>Mövzu</Th>
                    <Th>Tarix</Th>
                    <Th className="text-right">Əməliyyatlar</Th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <AnimatePresence initial={false}>
                    {showSkeleton ? (
                      Array.from({ length: 6 }).map((_, i) => (
                        <SkeletonRow key={`sk-${i}`} />
                      ))
                    ) : items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 text-center text-gray-500"
                        >
                          Kayit yok.
                        </td>
                      </tr>
                    ) : (
                      items.map((row) => (
                        <motion.tr
                          key={row._id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="border-t border-gray-100"
                        >
                          <Td className="font-medium">{row.fullName}</Td>
                          <Td>
                            <a
                              className="text-red-600 underline"
                              href={`mailto:${row.email}`}
                            >
                              {row.email}
                            </a>
                          </Td>
                          <Td>{row.phone || "-"}</Td>
                          <Td
                            className="max-w-[280px] truncate"
                            title={row.subject}
                          >
                            {row.subject}
                          </Td>
                          <Td>{formatDate(row.createdAt)}</Td>
                          <Td className="text-right">
                            <button
                              onClick={() => openDetail(row)}
                              className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium hover:border-red-300 hover:text-red-700"
                            >
                              Aç
                            </button>
                          </Td>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!error && (
            <div className="mt-4 flex items-center justify-between">
              <div className="text-xs text-gray-500">
                Cəmi {pagination.total} mesaj
              </div>
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                onPrev={() => gotoPage(pagination.page - 1)}
                onNext={() => gotoPage(pagination.page + 1)}
                onGo={(n) => gotoPage(n)}
              />
            </div>
          )}
        </div>
      </section>

      {/* Detail Modal */}
      <AnimatePresence>
        {(detailLoading || selected) && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 24 }}
              className="w-full max-w-xl rounded-3xl bg-white p-5 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Mesaj Detayi</h3>
                <button
                  onClick={() => {
                    setSelected(null);
                    setDetailLoading(false);
                  }}
                  className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              {detailLoading ? (
                <DetailSkeleton />
              ) : selected ? (
                <div className="mt-3 space-y-3 text-sm">
                  {selected._error && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-red-700">
                      {selected._error}
                    </div>
                  )}

                  <Field label="Ad Soyad" value={selected.fullName} />
                  <Field
                    label="Email"
                    value={
                      <a
                        href={`mailto:${selected.email}`}
                        className="text-red-600 underline"
                      >
                        {selected.email}
                      </a>
                    }
                  />
                  <Field label="Telefon" value={selected.phone || "-"} />
                  <Field label="Mövzu" value={selected.subject} />
                  <Field
                    label="Tarih"
                    value={`${formatDate(selected.createdAt)}${
                      selected.updatedAt &&
                      selected.updatedAt !== selected.createdAt
                        ? ` • guncelleme: ${formatDate(selected.updatedAt)}`
                        : ""
                    }`}
                  />
                  <div>
                    <div className="mb-1 text-xs font-medium text-gray-500">
                      Mesaj
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-3">
                      <pre className="whitespace-pre-wrap break-words text-[13px] leading-relaxed">
                        {selected.message}
                      </pre>
                    </div>
                  </div>
                </div>
              ) : null}

              {!detailLoading && selected && (
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    onClick={() =>
                      copy(`${selected.fullName} <${selected.email}>`)
                    }
                    className="rounded-full border border-gray-200 px-3 py-1.5 text-xs hover:border-red-300 hover:text-red-700"
                  >
                    Emaili kopyala
                  </button>
                  <a
                    href={`mailto:${
                      selected.email
                    }?subject=${encodeURIComponent(
                      `[GC] ${selected.subject || "Yanıt"}`
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
                  >
                    Yanitla
                  </a>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** ======================
 *  Small UI pieces
 *  ====================== */
function Th({ children, className = "" }) {
  return <th className={"px-3 py-3 " + className}>{children}</th>;
}
function Td({ children, className = "" }) {
  return <td className={"px-3 py-3 align-top " + className}>{children}</td>;
}

function SkeletonRow() {
  return (
    <tr className="border-t border-gray-100">
      {[...Array(6)].map((_, i) => (
        <td key={i} className="px-3 py-3">
          <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
        </td>
      ))}
    </tr>
  );
}

function Pagination({ page, pages, onPrev, onNext, onGo }) {
  const btn =
    "inline-flex items-center justify-center rounded-full border border-gray-200 px-3 py-1.5 text-xs hover:border-red-300 hover:text-red-700 disabled:opacity-50 disabled:hover:border-gray-200";
  const nums = Array.from(
    { length: Math.max(pages, 1) },
    (_, i) => i + 1
  ).slice(Math.max(0, page - 3), Math.max(0, page - 3) + 5);

  return (
    <div className="flex items-center gap-2">
      <button className={btn} onClick={onPrev} disabled={page <= 1}>
        Əvvəlki
      </button>
      {nums.map((n) => (
        <button
          key={n}
          onClick={() => onGo(n)}
          className={
            btn + (n === page ? " !border-red-400 !text-red-700 bg-red-50" : "")
          }
        >
          {n}
        </button>
      ))}
      <button className={btn} onClick={onNext} disabled={page >= pages}>
        Sonrakı
      </button>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3">
      <div className="text-xs font-medium text-gray-500">{label}</div>
      <div className="text-sm text-gray-800">{value}</div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mt-3 space-y-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-4 w-full animate-pulse rounded bg-gray-200" />
      ))}
      <div className="h-24 w-full animate-pulse rounded-2xl bg-gray-200" />
    </div>
  );
}

/** ======================
 *  Utils
 *  ====================== */
function formatDate(d) {
  try {
    return new Date(d).toLocaleString();
  } catch {
    return "-";
  }
}
function copy(text) {
  if (navigator?.clipboard?.writeText) navigator.clipboard.writeText(text);
}
