import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { errorResponse, requireAdmin } from "@/lib/auth/guard";
import { createPage } from "@/lib/content/service";

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const result = await createPage(await request.json());
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
