"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Image as ImageIcon,
  Save,
  Trash2,
  X,
  Search,
  Pencil,
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Plus,
  Minus,
  Type,
} from "lucide-react";
import adminApi from "../utils/adminApi";

/** Assets helper */
const ASSET_BASE =
  typeof process !== "undefined" ? process.env.NEXT_PUBLIC_API || "" : "";
const toAssetUrl = (p) => {
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  if (p.startsWith("blob:")) return p;
  return `${ASSET_BASE}${p.startsWith("/") ? "" : "/"}${p}`;
};

/* ---------- UI helpers ---------- */
function Input({ label, ...props }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm text-gray-900">{label}</span>
      <input
        className="w-full rounded-2xl border border-gray-200/80 bg-white/70 px-3 py-2 outline-none shadow-[0_1px_0_#0000000d_inset] focus:ring-4 focus:ring-gray-900/5 focus:border-gray-300 transition"
        {...props}
      />
    </label>
  );
}

function Button({ children, className = "", ...props }) {
  return (
    <button
      className={
        "inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium text-gray-900 bg-white border border-gray-200 hover:shadow-md hover:-translate-y-[1px] active:translate-y-0 transition will-change-transform disabled:opacity-50 disabled:cursor-not-allowed " +
        className
      }
      {...props}
    >
      {children}
    </button>
  );
}

/* ---------- Minimal RichBody editor ---------- */
function RichBody({
  label,
  html = "",
  onChange,
  placeholder = "Mətni buraya yazın...",
  minHeight = 160,
}) {
  const editorRef = useRef(null);

  // dışarıdan gelen html'i editöre yaz
  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML !== (html || "")) {
      editorRef.current.innerHTML = html || "";
    }
  }, [html]);

  // font size 1..7
  const sizeRef = useRef(3);

  const focusEditor = () => editorRef.current?.focus();

  const bubble = () => {
    if (!onChange || !editorRef.current) return;
    onChange(editorRef.current.innerHTML);
  };

  const applyCmd = (cmd, val = null) => {
    focusEditor();
    try {
      document.execCommand("styleWithCSS", false, false);
    } catch {}
    document.execCommand(cmd, false, val);
    bubble();
  };

  const incFont = () => {
    focusEditor();
    sizeRef.current = Math.min(7, (sizeRef.current || 3) + 1);
    applyCmd("fontSize", sizeRef.current);
  };
  const decFont = () => {
    focusEditor();
    sizeRef.current = Math.max(1, (sizeRef.current || 3) - 1);
    applyCmd("fontSize", sizeRef.current);
  };

  const onPaste = (e) => {
    e.preventDefault();
    const text =
      (e.clipboardData || window.clipboardData)?.getData("text") || "";
    document.execCommand("insertText", false, text);
    bubble();
  };

  const onInput = () => bubble();

  // placeholder görünürlüğü
  const showPlaceholder =
    !(html && html.replace(/<[^>]*>/g, "").trim()) &&
    !(editorRef.current && editorRef.current.innerText.trim());

  return (
    <div className="space-y-2">
      {label && <span className="text-sm text-gray-900">{label}</span>}

      {/* Toolbar */}
      <div className="flex items-center gap-1">
        <Button
          type="button"
          className="!px-3 !py-1.5"
          onMouseDown={(e) => e.preventDefault()}
          onClick={decFont}
          title="Font küçült (A-)"
        >
          <Minus size={16} />
          <Type size={16} />
        </Button>
        <Button
          type="button"
          className="!px-3 !py-1.5"
          onMouseDown={(e) => e.preventDefault()}
          onClick={incFont}
          title="Font büyüt (A+)"
        >
          <Plus size={16} />
          <Type size={16} />
        </Button>
        <Button
          type="button"
          className="!px-3 !py-1.5"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyCmd("bold")}
          title="Kalın (Bold)"
        >
          <BoldIcon size={16} />
        </Button>
        <Button
          type="button"
          className="!px-3 !py-1.5"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyCmd("italic")}
          title="Italic"
        >
          <ItalicIcon size={16} />
        </Button>
      </div>

      {/* Editor */}
      <div className="relative">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={onInput}
          onBlur={onInput}
          onPaste={onPaste}
          className="rich-editor w-full rounded-2xl border border-gray-200/80 bg-white/70 px-3 py-2 outline-none shadow-[0_1px_0_#0000000d_inset] focus:ring-4 focus:ring-gray-900/5 focus:border-gray-300 transition whitespace-pre-wrap break-words"
          style={{
            minHeight,
            lineHeight: "1.6",
          }}
          aria-label={typeof label === "string" ? label : "rich body"}
        />
        {/* Placeholder */}
        {showPlaceholder && (
          <div className="pointer-events-none absolute left-3 top-2 text-gray-400 text-sm select-none">
            {placeholder}
          </div>
        )}
      </div>

      {/* font size eşleme + içerik stilleri (editör içinde) */}
      <style jsx>{`
        .rich-editor font[size="1"] {
          font-size: 0.75rem;
        }
        .rich-editor font[size="2"] {
          font-size: 0.875rem;
        }
        .rich-editor font[size="3"] {
          font-size: 1rem;
        }
        .rich-editor font[size="4"] {
          font-size: 1.125rem;
        }
        .rich-editor font[size="5"] {
          font-size: 1.25rem;
        }
        .rich-editor font[size="6"] {
          font-size: 1.5rem;
        }
        .rich-editor font[size="7"] {
          font-size: 1.875rem;
        }
        .rich-editor p,
        .rich-editor div {
          margin: 0.5rem 0;
        }
        .rich-editor img {
          max-width: 100%;
          height: auto;
          border-radius: 12px;
        }
      `}</style>
    </div>
  );
}

/* ---------- Langs ---------- */
const LANGS = [
  {
    key: "AZ",
    title: "Azərbaycan",
    titleKey: "titleAZ",
    descKey: "descriptionAZ",
  },
  {
    key: "EN",
    title: "English",
    titleKey: "titleEN",
    descKey: "descriptionEN",
  },
  {
    key: "CN",
    title: "中文 (Chinese)",
    titleKey: "titleCN",
    descKey: "descriptionCN",
  },
];

export default function BlogAdminPage() {
  const [tab, setTab] = useState("AZ");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  // Create form
  const [form, setForm] = useState({
    titleAZ: "",
    titleEN: "",
    titleCN: "",
    descriptionAZ: "",
    descriptionEN: "",
    descriptionCN: "",
  });

  // Multer
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // List
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [listLoading, setListLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);

  // EDIT modal
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editTab, setEditTab] = useState("AZ");
  const [editForm, setEditForm] = useState({
    titleAZ: "",
    titleEN: "",
    titleCN: "",
    descriptionAZ: "",
    descriptionEN: "",
    descriptionCN: "",
  });
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / limit)),
    [total, limit]
  );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const visibleTitleKey = useMemo(
    () => LANGS.find((l) => l.key === tab)?.titleKey || "titleAZ",
    [tab]
  );
  const visibleDescKey = useMemo(
    () => LANGS.find((l) => l.key === tab)?.descKey || "descriptionAZ",
    [tab]
  );

  const handleChange = (key) => (e) =>
    setForm((s) => ({ ...s, [key]: e.target.value }));

  const onPickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(f);
    setImagePreview(URL.createObjectURL(f));
  };

  const validateForm = () => {
    const req = [
      "titleAZ",
      "titleEN",
      "titleCN",
      "descriptionAZ",
      "descriptionEN",
      "descriptionCN",
    ];
    for (const k of req) {
      if (!String(form[k] || "").trim()) {
        showToast("Zehmet olmasa butun diller ucun metnleri doldurun.");
        return false;
      }
    }
    if (!imageFile) {
      showToast("Sekil fayli teleb olunur (Multer).");
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setForm({
      titleAZ: "",
      titleEN: "",
      titleCN: "",
      descriptionAZ: "",
      descriptionEN: "",
      descriptionCN: "",
    });
    setTab("AZ");
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview("");
    setImageFile(null);
  };

  const createPost = async () => {
    if (!validateForm()) return;
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("titleAZ", form.titleAZ);
      fd.append("titleEN", form.titleEN);
      fd.append("titleCN", form.titleCN);
      fd.append("descriptionAZ", form.descriptionAZ);
      fd.append("descriptionEN", form.descriptionEN);
      fd.append("descriptionCN", form.descriptionCN);
      fd.append("image", imageFile);

      await adminApi.post("/blogs", fd, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast("Bloq ugurla yaradildi.");
      resetForm();
      fetchList();
    } catch (err) {
      console.error(err);
      showToast(err?.response?.data?.message || "Yaradarken xeta bas verdi");
    } finally {
      setLoading(false);
    }
  };

  const fetchList = async () => {
    try {
      setListLoading(true);
      const params = { page, limit };
      if (q.trim()) params.q = q.trim();
      const { data } = await adminApi.get("/blogs", {
        params,
        withCredentials: true,
      });
      const blogs = data?.blogs || [];
      setRows(blogs);
      if (data?.pagination?.total != null) setTotal(data.pagination.total);
      else setTotal(blogs.length);
    } catch (err) {
      console.error(err);
      setRows([]);
      setTotal(0);
    } finally {
      setListLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Silmeye eminsiniz?")) return;
    try {
      await adminApi.delete(`/blogs/${id}`, { withCredentials: true });
      showToast("Silindi.");
      fetchList();
    } catch (err) {
      console.error(err);
      showToast(err?.response?.data?.message || "Silme xetasi");
    }
  };

  // ---------- EDIT: open & populate ----------
  const openEdit = (row) => {
    setEditId(row?._id);
    setEditForm({
      titleAZ: row?.titleAZ || "",
      titleEN: row?.titleEN || "",
      titleCN: row?.titleCN || "",
      descriptionAZ: row?.descriptionAZ || "",
      descriptionEN: row?.descriptionEN || "",
      descriptionCN: row?.descriptionCN || "",
    });
    setEditTab("AZ");
    setEditImageFile(null);
    setEditImagePreview(toAssetUrl(row?.image || ""));
    setEditOpen(true);
  };

  const onEditPickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (editImagePreview && editImagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(editImagePreview);
    }
    setEditImageFile(f);
    setEditImagePreview(URL.createObjectURL(f));
  };

  const updatePost = async () => {
    if (!editId) return;
    try {
      setLoading(true);

      if (editImageFile) {
        const fd = new FormData();
        fd.append("titleAZ", editForm.titleAZ);
        fd.append("titleEN", editForm.titleEN);
        fd.append("titleCN", editForm.titleCN);
        fd.append("descriptionAZ", editForm.descriptionAZ);
        fd.append("descriptionEN", editForm.descriptionEN);
        fd.append("descriptionCN", editForm.descriptionCN);
        fd.append("image", editImageFile);

        await adminApi.put(`/blogs/${editId}`, fd, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await adminApi.put(
          `/blogs/${editId}`,
          {
            titleAZ: editForm.titleAZ,
            titleEN: editForm.titleEN,
            titleCN: editForm.titleCN,
            descriptionAZ: editForm.descriptionAZ,
            descriptionEN: editForm.descriptionEN,
            descriptionCN: editForm.descriptionCN,
          },
          { withCredentials: true }
        );
      }

      showToast("Bloq ugurla yenilendi.");
      setEditOpen(false);
      fetchList();
    } catch (err) {
      console.error(err);
      showToast(err?.response?.data?.message || "Yenileme xetasi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit]);

  return (
    <div className="min-h-screen relative bg-[radial-gradient(1200px_800px_at_20%_-10%,#f5f7ff,transparent),radial-gradient(800px_600px_at_110%_10%,#eef1ff,transparent)]">
      {/* soft vignette */}
      <div className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(circle_at_center,black_40%,transparent_70%)]"></div>

      {/* Header */}
      <div className="sticky top-0 z-20 backdrop-blur-md bg-white/70 border-b border-gray-200/60">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="h-10 w-10 grid place-content-center rounded-2xl bg-gray-900 text-white shadow-sm"
            >
              <ImageIcon size={18} />
            </motion.div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-gray-900">
                Blog Admin
              </h1>
              <p className="text-xs text-gray-500">
                AZ • EN • CN – coxdilli mezmun idaresi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                placeholder="Axtar..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchList()}
                className="rounded-2xl border border-gray-200 bg-white/80 pl-9 pr-3 py-2 text-sm shadow-[0_1px_0_#0000000d_inset] focus:ring-4 focus:ring-gray-900/5 focus:border-gray-300 transition"
              />
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            </div>
            <Button onClick={() => fetchList()}>Yenile</Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-gray-200/70 bg-white/80 shadow-sm"
        >
          <div className="p-4 border-b border-gray-200/70 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Yeni Blog</h2>
              <p className="text-xs text-gray-500">
                Butun dillerde basliq ve tesvir teleb olunur
              </p>
            </div>

            {/* Language pills */}
            <div className="flex gap-2">
              {LANGS.map((l) => {
                const active = tab === l.key;
                return (
                  <button
                    key={l.key}
                    onClick={() => setTab(l.key)}
                    className={
                      "rounded-2xl px-3 py-1.5 text-sm border transition " +
                      (active
                        ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                        : "bg-white text-gray-800 border-gray-200 hover:border-gray-300")
                    }
                  >
                    {l.key}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 space-y-4">
            {/* Language specific fields */}
            <div className="grid grid-cols-1 gap-4">
              <Input
                label={
                  tab === "AZ"
                    ? "Basliq (AZ)"
                    : tab === "EN"
                    ? "Title (EN)"
                    : "标题 (CN)"
                }
                value={form[visibleTitleKey]}
                onChange={handleChange(visibleTitleKey)}
                placeholder={
                  tab === "AZ"
                    ? "Meselen: Xeyriyye layihamiz"
                    : tab === "EN"
                    ? "e.g., Our charity project"
                    : "例如: 我们的公益项目"
                }
              />

              {/* RichBody (CREATE) */}
              <RichBody
                label={
                  tab === "AZ"
                    ? "Tesvir (AZ)"
                    : tab === "EN"
                    ? "Description (EN)"
                    : "描述 (CN)"
                }
                html={form[visibleDescKey]}
                onChange={(val) =>
                  setForm((s) => ({ ...s, [visibleDescKey]: val }))
                }
                placeholder={
                  tab === "AZ"
                    ? "Meqalenin qisaca tesviri..."
                    : tab === "EN"
                    ? "Short description of the article..."
                    : "文章的简短描述..."
                }
                minHeight={180}
              />
            </div>

            {/* Image (Multer file) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <label className="block space-y-2">
                <span className="text-sm text-gray-900">Sekil fayli</span>
                <div className="group rounded-2xl border border-dashed border-gray-300 bg-white/70 hover:bg-white transition p-3">
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={onPickFile}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm bg-white/80 shadow-[0_1px_0_#0000000d_inset] focus:ring-4 focus:ring-gray-900/5 focus:border-gray-300 transition"
                    />
                  </div>
                  <span className="mt-2 block text-[11px] text-gray-500">
                    JPEG/PNG, ~5MB
                  </span>
                </div>
              </label>

              <div className="rounded-2xl border border-gray-200/70 bg-gray-50 p-3">
                <span className="block text-xs text-gray-500 mb-2">
                  On baxis
                </span>
                <div className="aspect-video w-full overflow-hidden rounded-xl bg-white grid place-content-center">
                  {imagePreview ? (
                    <img
                      src={toAssetUrl(imagePreview)}
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-400 text-sm flex items-center gap-2">
                      <ImageIcon size={16} /> Sekil secin
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button
                onClick={resetForm}
                className="bg-white text-gray-900 border-gray-200 hover:border-gray-300"
                type="button"
              >
                <X size={16} /> Temizle
              </Button>
              <Button
                onClick={createPost}
                disabled={loading}
                className="bg-red-600 text-black border-transparent hover:opacity-90 shadow-sm"
              >
                <Save size={16} /> {loading ? "Yaradilir..." : "Yarat"}
              </Button>
            </div>
          </div>
        </motion.div>

        {/* List Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-gray-200/70 bg-white/80 shadow-sm"
        >
          <div className="p-4 border-b border-gray-200/70 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Bloglar</h2>
              <p className="text-xs text-gray-500">
                Yaradilmis mezmun siyahisi
              </p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <label className="flex items-center gap-2 text-gray-700">
                Sehife olcusu:
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-xl border border-gray-200 bg-white/80 px-2 py-1 shadow-[0_1px_0_#0000000d_inset] focus:ring-4 focus:ring-gray-900/5 focus:border-gray-300 transition"
                >
                  {[5, 10, 20, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="p-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2 px-2">Sekil</th>
                  <th className="py-2 px-2">Basliq (AZ)</th>
                  <th className="py-2 px-2">Basliq (EN)</th>
                  <th className="py-2 px-2">Basliq (CN)</th>
                  <th className="py-2 px-2">Tarix</th>
                  <th className="py-2 px-2 text-right">Emeliyyatlar</th>
                </tr>
              </thead>
              <tbody>
                {listLoading ? (
                  <tr>
                    <td className="py-8 text-center text-gray-400" colSpan={6}>
                      Yuklenir...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td className="py-8 text-center text-gray-400" colSpan={6}>
                      Mezmun tapilmadi
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <motion.tr
                      key={r._id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border-b hover:bg-gray-50/70"
                    >
                      <td className="py-2 px-2">
                        <div className="h-12 w-20 overflow-hidden rounded-xl bg-gray-100">
                          <img
                            src={toAssetUrl(r.image)}
                            alt={r.titleAZ}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="py-2 px-2 font-medium text-gray-900">
                        <span className="line-clamp-1">{r.titleAZ}</span>
                      </td>
                      <td className="py-2 px-2">
                        <span className="line-clamp-1">{r.titleEN}</span>
                      </td>
                      <td className="py-2 px-2">
                        <span className="line-clamp-1">{r.titleCN}</span>
                      </td>
                      <td className="py-2 px-2 text-gray-500">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-2 px-2">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            className="bg-red-600 text-black border-transparent hover:opacity-90 shadow-sm"
                            onClick={() => openEdit(r)}
                          >
                            <Pencil size={16} /> Edit
                          </Button>
                          <Button
                            className="text-gray-900 border-gray-300 hover:border-gray-400"
                            onClick={() => remove(r._id)}
                          >
                            <Trash2 size={16} /> Sil
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Cemi: <b className="text-gray-900">{total}</b>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                ← Evvelki
              </Button>
              <span className="text-sm text-gray-700">
                {page} / {totalPages}
              </span>
              <Button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                Sonraki →
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {editOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/30"
              onClick={() => setEditOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.98, y: 6, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.98, y: 6, opacity: 0 }}
              className="relative w-full max-w-3xl mx-4 rounded-3xl border border-gray-200 bg-white/95 backdrop-blur-md shadow-xl"
            >
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Bloqu redakte et
                  </h3>
                  <p className="text-xs text-gray-500">
                    Mezmunu yenileyin ve yadda saxlayin
                  </p>
                </div>

                <div className="flex gap-2 items-center">
                  {LANGS.map((l) => {
                    const active = editTab === l.key;
                    return (
                      <button
                        key={l.key}
                        onClick={() => setEditTab(l.key)}
                        className={
                          "rounded-2xl px-3 py-1.5 text-sm border transition " +
                          (active
                            ? "bg-red-600 text-white border-red-600 shadow-sm"
                            : "bg-white text-gray-800 border-gray-200 hover:border-gray-300")
                        }
                      >
                        {l.key}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setEditOpen(false)}
                    className="ml-2 rounded-2xl p-2 border border-gray-200 hover:bg-gray-50"
                    aria-label="close"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="p-4 grid grid-cols-1 gap-4">
                {/* Title */}
                <Input
                  label={
                    editTab === "AZ"
                      ? "Basliq (AZ)"
                      : editTab === "EN"
                      ? "Title (EN)"
                      : "标题 (CN)"
                  }
                  value={
                    editForm[LANGS.find((l) => l.key === editTab)?.titleKey]
                  }
                  onChange={(e) =>
                    setEditForm((s) => ({
                      ...s,
                      [LANGS.find((l) => l.key === editTab)?.titleKey]:
                        e.target.value,
                    }))
                  }
                />

                {/* RichBody (EDIT) */}
                <RichBody
                  label={
                    editTab === "AZ"
                      ? "Tesvir (AZ)"
                      : editTab === "EN"
                      ? "Description (EN)"
                      : "描述 (CN)"
                  }
                  html={editForm[LANGS.find((l) => l.key === editTab)?.descKey]}
                  onChange={(val) =>
                    setEditForm((s) => ({
                      ...s,
                      [LANGS.find((l) => l.key === editTab)?.descKey]: val,
                    }))
                  }
                  placeholder={
                    editTab === "AZ"
                      ? "Meqalenin qisaca tesviri..."
                      : editTab === "EN"
                      ? "Short description..."
                      : "文章的简短描述..."
                  }
                  minHeight={180}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <label className="block space-y-2">
                    <span className="text-sm text-gray-900">
                      Sekil (isteye gore deyisin)
                    </span>
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white/70 hover:bg-white transition p-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={onEditPickFile}
                        className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm bg-white/80 shadow-[0_1px_0_#0000000d_inset] focus:ring-4 focus:ring-gray-900/5 focus:border-gray-300 transition"
                      />
                      <span className="mt-2 block text-[11px] text-gray-500">
                        JPEG/PNG, ~5MB
                      </span>
                    </div>
                  </label>

                  <div className="rounded-2xl border border-gray-200/70 bg-gray-50 p-3">
                    <span className="block text-xs text-gray-500 mb-2">
                      Cari/yenilenmis sekil
                    </span>
                    <div className="aspect-video w-full overflow-hidden rounded-xl bg-white grid place-content-center">
                      {editImagePreview ? (
                        <img
                          src={toAssetUrl(editImagePreview)}
                          alt="edit-preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-gray-400 text-sm flex items-center gap-2">
                          <ImageIcon size={16} /> Sekil yoxdur
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 flex items-center justify-end gap-3 border-t border-gray-200">
                <Button
                  onClick={() => setEditOpen(false)}
                  className="bg-white text-gray-900 border-gray-200 hover:border-gray-300"
                >
                  <X size={16} /> Bagla
                </Button>
                <Button
                  onClick={updatePost}
                  disabled={loading}
                  className="bg-red-600 text-black border-transparent hover:opacity-90 shadow-sm"
                >
                  <Save size={16} /> {loading ? "Yenilenir..." : "Yadda saxla"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="rounded-2xl bg-gray-900 text-white px-4 py-2 shadow-lg">
              {toast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
