"use client";
import { useEffect, useState } from "react";
import { FaWhatsapp, FaWeixin } from "react-icons/fa";

export default function FloatingChatButtons({
  whatsapp = process.env.NEXT_PUBLIC_WHATSAPP, // "+994501112233"
  wechatId = process.env.NEXT_PUBLIC_WECHAT_ID, // numaran
  whatsappText = process.env.NEXT_PUBLIC_WHATSAPP_TEXT || "Salam!",
}) {
  const [showQr, setShowQr] = useState(false);

  // Buraya kendi görsel yolunu koydun:
  const wechatQr = "/assets/images/wechatqr.jpg";

  const digits = (v) => (v || "").replace(/\D/g, "");
  const waLink = whatsapp
    ? `https://wa.me/${digits(whatsapp)}?text=${encodeURIComponent(
        whatsappText
      )}`
    : "#";

  const openWeChatQr = (e) => {
    e.preventDefault();
    if (!wechatId && !wechatQr) return;
    setShowQr(true);
  };

  // ESC ile kapat
  useEffect(() => {
    if (!showQr) return;
    const onKey = (e) => e.key === "Escape" && setShowQr(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showQr]);

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 flex gap-3">
        {/* WhatsApp */}
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          title="WhatsApp ilə yaz"
          className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center hover:scale-105 transition"
        >
          <FaWhatsapp className="text-[24px] text-[#007A3E]" />
        </a>

        {/* WeChat (QR modal açar) */}
        <a
          href="#"
          onClick={openWeChatQr}
          aria-label="WeChat"
          title={wechatId ? `WeChat: ${wechatId}` : "WeChat"}
          className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center hover:scale-105 transition"
        >
          <FaWeixin className="text-[24px] text-[#007A3E]" />
        </a>
      </div>

      {/* Modal */}
      {showQr && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] flex items-center justify-center px-4"
          onClick={() => setShowQr(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="
              relative w-full max-w-sm
              rounded-2xl bg-white/90 shadow-2xl
              ring-1 ring-black/5
              transition-all duration-200
              translate-y-0 scale-100
            "
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setShowQr(false)}
              aria-label="Bağla"
              className="
                absolute right-2.5 top-2.5
                h-8 w-8 rounded-full
                flex items-center justify-center
                text-gray-500 hover:text-gray-700
                hover:bg-black/5 transition
              "
            >
              ✕
            </button>

            {/* Header */}
            <div className="px-5 pt-5 pb-3 text-center">
              <h3 className="text-base font-semibold tracking-tight">WeChat</h3>
              {wechatId && (
                <p className="mt-1 text-xs text-gray-500">Nömrə: {wechatId}</p>
              )}
            </div>

            {/* Image: border-siz, full width, modern görünüş */}
            <div className="px-4">
              {wechatQr ? (
                <img
                  src={wechatQr}
                  alt="WeChat QR"
                  className="
                    w-full h-auto
                    rounded-xl
                    shadow-md
                    select-none
                    pointer-events-none
                  "
                  draggable={false}
                />
              ) : (
                <div className="w-full h-[220px] rounded-xl bg-gray-100 grid place-items-center text-sm text-gray-500">
                  QR görseli əlavə et
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="px-5 pt-4 pb-5 flex items-center justify-center gap-3">
              {wechatId && (
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(wechatId);
                    } catch {}
                  }}
                  className="
                    px-4 py-2 rounded-full text-sm font-medium
                    border border-gray-200 hover:border-gray-300
                    hover:bg-gray-50 transition
                  "
                >
                  Kopyala
                </button>
              )}
              <button
                onClick={() => setShowQr(false)}
                className="
                  px-4 py-2 rounded-full text-sm font-medium
                  bg-[#E7000B] text-white hover:bg-red-700
                  shadow-sm transition
                "
              >
                Bağla
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
