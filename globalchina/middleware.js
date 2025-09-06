import { NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Tarayıcı dilini kapat → URL'de locale yoksa defaultLocale ("az")
// fakat kullanıcı seçimini cookie ilə yadda saxlayacağıq
const intlMiddleware = createMiddleware({
  ...routing,
  localeDetection: false,
});

const LOCALES = routing.locales || ["az", "en", "zh-CN"];
const DEFAULT_LOCALE = routing.defaultLocale || "az";

export default function middleware(req) {
  const url = req.nextUrl;
  const { pathname, search } = url;

  // 1) URL-dən locale seqmentini oxu
  const seg = pathname.split("/")[1];
  const hasLocaleInPath = LOCALES.includes(seg);
  const lastLocaleCookie = req.cookies.get("locale")?.value;
  const rememberedLocale = LOCALES.includes(lastLocaleCookie)
    ? lastLocaleCookie
    : DEFAULT_LOCALE;

  // 2) Əgər URL-də locale yoxdursa → son seçilən locale-ə yönləndir (cookie),
  // cookie yoxdursa default "az" istifadə et
  if (!hasLocaleInPath) {
    const targetLocale = rememberedLocale;
    const redirectTo = `/${targetLocale}${pathname}${search || ""}`;
    return NextResponse.redirect(new URL(redirectTo, url));
  }

  // 3) next-intl middleware işləsin
  const response = intlMiddleware(req);

  // 4) URL-də locale varsa → onu cookie-yə yaz (seçimi yadda saxla)
  response.cookies.set("locale", seg, {
    path: "/",
    httpOnly: false,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // 1 il
  });

  // 5) Qorumalı/redirect qaydaları (locale-aware)
  const normalizedPath = LOCALES.includes(seg)
    ? pathname.slice(seg.length + 1) || "/"
    : pathname;

  const token = req.cookies.get("token")?.value;
  const adminToken = req.cookies.get("adminToken")?.value;

  const isProtectedRoute =
    normalizedPath.startsWith("/admin") || normalizedPath === "/updateprofile";

  const isPublicRoute =
    normalizedPath.endsWith("/login") || normalizedPath.endsWith("/register");

  const isAdminRoute = normalizedPath.startsWith("/admin");
  const isAdminLogin = normalizedPath === "/admin/login";

  if (isAdminRoute && !isAdminLogin && !adminToken) {
    return NextResponse.redirect(new URL(`/${seg}/admin/login`, url));
  }

  if (!token && isProtectedRoute && !isAdminRoute) {
    return NextResponse.redirect(new URL(`/${seg}/login`, url));
  }

  if (token && isPublicRoute) {
    return NextResponse.redirect(new URL(`/${seg}`, url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
    "/(az|en|zh-CN)/admin/:path*",
    "/(az|en|zh-CN)/updateprofile",
    "/(az|en|zh-CN)/login",
    "/(az|en|zh-CN)/register",
  ],
};
