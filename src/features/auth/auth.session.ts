import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";

const SESSION_COOKIE = "aftercare_session";

type SessionPayload = {
  userId: string;
  role: string;
  email: string;
  name: string;
};

function sign(value: string) {
  return createHmac("sha256", env.AUTH_SECRET).update(value).digest("hex");
}

function encode(payload: SessionPayload) {
  const raw = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${raw}.${sign(raw)}`;
}

function decode(token: string): SessionPayload | null {
  const [raw, sig] = token.split(".");
  if (!raw || !sig) {
    return null;
  }

  const expected = sign(raw);
  if (Buffer.from(sig).length !== Buffer.from(expected).length) {
    return null;
  }

  const isValid = timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!isValid) {
    return null;
  }

  return JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as SessionPayload;
}

export async function createSession(response: NextResponse, payload: SessionPayload) {
  response.cookies.set(SESSION_COOKIE, encode(payload), {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSession(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, expires: new Date(0), path: "/" });
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return decode(token);
}

export function getSessionFromRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return decode(token);
}
