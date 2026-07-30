import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { estAdmin } from "@/lib/admin-auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/admin/login")) {
    return NextResponse.next();
  }

  // /api/reports/* contient téléphones, anecdotes et photos — même
  // périmètre de protection que /api/admin/*, même si le chemin diffère.
  if (pathname.startsWith("/api/admin") || pathname.startsWith("/api/reports")) {
    if (!(await estAdmin(request))) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname !== "/admin/login" && !(await estAdmin(request))) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/api/reports/:path*"],
};
