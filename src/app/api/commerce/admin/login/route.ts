import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  validateDemoAdminCredentials,
} from "@/lib/commerce-auth";

function isHttpsRequest(request: Request): boolean {
  return (
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://")
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = body.email ?? "";
    const password = body.password ?? "";

    if (!validateDemoAdminCredentials(email, password)) {
      return NextResponse.json(
        { ok: false, error: "Invalid demo admin email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(email.trim().toLowerCase());
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(request),
      path: "/",
      maxAge: 60 * 60 * 4,
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
