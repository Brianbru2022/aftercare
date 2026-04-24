import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/features/auth/auth.service";
import { createSession } from "@/features/auth/auth.session";
import { loginSchema } from "@/features/auth/auth.schemas";
import { fail } from "@/features/shared/api-response";
import { AppError } from "@/features/shared/errors";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = loginSchema.parse(await request.json());
    const user = await authenticate(body.email, body.password);

    await prisma.auditEvent.create({
      data: {
        entityType: "USER",
        entityId: user.id,
        eventType: "LOGIN",
        summary: `User ${user.email} signed in`,
        performedById: user.id,
      },
    });

    const response = NextResponse.json({
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
    });

    await createSession(response, {
      userId: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
    });

    return response;
  } catch (error) {
    if (error instanceof AppError) {
      return fail(error.status, error.code, error.message);
    }
    return fail(400, "INVALID_REQUEST", "Unable to sign in.");
  }
}
