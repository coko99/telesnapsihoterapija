import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { errorResponse, requireAdmin } from "@/lib/auth/guard";
import { removePage, savePage } from "@/lib/content/service";

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { id?: string };
    const result = await savePage({ ...body, id });
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const result = await removePage(id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 404 });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
