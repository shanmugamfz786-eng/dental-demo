import { NextResponse, type NextRequest } from "next/server";

const CLINIC_COOKIE_NAME = "dentflow_clinic_admin_session";
const COMMERCE_COOKIE_NAME = "dentflow_commerce_admin_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/clinic/admin")) {
    const isLogin = pathname === "/clinic/admin/login";
    const hasCookie = Boolean(request.cookies.get(CLINIC_COOKIE_NAME)?.value);
    if (!isLogin && !hasCookie) {
      return NextResponse.redirect(new URL("/clinic/admin/login", request.url));
    }
    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    response.headers.set("Pragma", "no-cache");
    return response;
  }

  if (pathname.startsWith("/commerce/admin")) {
    const isLogin = pathname === "/commerce/admin/login";
    const hasCookie = Boolean(request.cookies.get(COMMERCE_COOKIE_NAME)?.value);
    if (!isLogin && !hasCookie) {
      return NextResponse.redirect(
        new URL("/commerce/admin/login", request.url)
      );
    }
    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    response.headers.set("Pragma", "no-cache");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/clinic/admin/:path*", "/commerce/admin/:path*"],
};
