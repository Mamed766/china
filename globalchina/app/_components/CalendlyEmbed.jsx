"use client";

export default function CalendlyEmbed({ height = 780 }) {
  const url = process.env.NEXT_PUBLIC_CALENDLY_LINK; // tüm eventler ya da tek event
  // Renkleri sitene uydurmak istersen query paramları ekleyebilirsin:
  // ?primary_color=dc2626&text_color=111827&background_color=ffffff&hide_gdpr_banner=1
  const params =
    "primary_color=dc2626&text_color=111827&background_color=ffffff&hide_gdpr_banner=1";
  const src = `${url}${url.includes("?") ? "&" : "?"}${params}`;

  return (
    <div className="mx-auto w-full max-w-6xl rounded-3xl border border-gray-100 p-2 shadow-[0_8px_40px_-20px_rgba(0,0,0,0.25)]">
      <div className="relative w-full" style={{ height }}>
        <iframe
          title="Calendly"
          src={src}
          className="absolute inset-0 h-full w-full rounded-2xl"
          frameBorder="0"
        />
      </div>
    </div>
  );
}
