import { NextResponse } from "next/server";
import {
  TYPE_STUDIO_COOKIE_NAME,
  createTypeStudioSessionToken,
  isTypeStudioAuthenticated,
  verifyTypeStudioCredentials,
} from "@/lib/type-studio-auth";

interface AuthRequestBody {
  username?: string;
  password?: string;
}

function isHttpsRequest(req: Request): boolean {
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET() {
  const authenticated = await isTypeStudioAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: Request) {
  let payload: AuthRequestBody;
  try {
    payload = (await req.json()) as AuthRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Dữ liệu đăng nhập không hợp lệ." },
      { status: 400 },
    );
  }

  const username = typeof payload.username === "string" ? payload.username : "";
  const password = typeof payload.password === "string" ? payload.password : "";

  if (!username.trim() || !password) {
    return NextResponse.json(
      { ok: false, error: "Vui lòng nhập đầy đủ tài khoản và mật khẩu." },
      { status: 400 },
    );
  }

  if (!verifyTypeStudioCredentials(username, password)) {
    return NextResponse.json(
      { ok: false, error: "Tài khoản hoặc mật khẩu chưa chính xác." },
      { status: 401 },
    );
  }

  const { token, maxAge } = createTypeStudioSessionToken();
  const res = NextResponse.json({ ok: true, authenticated: true });
  res.cookies.set({
    name: TYPE_STUDIO_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge,
    secure: isHttpsRequest(req),
  });
  return res;
}

export async function DELETE(req: Request) {
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set({
    name: TYPE_STUDIO_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isHttpsRequest(req),
  });
  return res;
}
