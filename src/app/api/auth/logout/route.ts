import { NextResponse } from "next/server";
import { clearSession } from "@/features/auth/auth.session";

export async function POST() {
  const response = NextResponse.json({ data: { success: true } });
  await clearSession(response);
  return response;
}
