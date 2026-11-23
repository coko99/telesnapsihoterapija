import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { errorResponse, requireAdmin } from "@/lib/auth/guard";
import { addMedia, removeMedia, updateMediaAlt } from "@/lib/content/service";

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const form = await request.formData();
    const file = form.get("file");
    const alt = String(form.get("alt") ?? "");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Izaberite sliku." }, { status: 400 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const result = await addMedia(bytes, alt);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as { id?: string; alt?: string };
    const result = await updateMediaAlt(String(body.id ?? ""), String(body.alt ?? ""));
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const id = request.nextUrl.searchParams.get("id") ?? "";
    const result = await removeMedia(id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 404 });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
