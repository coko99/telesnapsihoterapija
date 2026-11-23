import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { errorResponse, requireAdmin } from "@/lib/auth/guard";
import { githubConfigured } from "@/lib/content/github";
import { loadEditable } from "@/lib/content/service";
import { mailStatus } from "@/lib/contact/mail";

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const site = await loadEditable();
    return NextResponse.json({
      ...site,
      system: {
        mail: mailStatus() === "fail" ? "unconfigured" : mailStatus(),
        storage: githubConfigured() ? "github" : "files",
        deployHook: Boolean(process.env.VERCEL_DEPLOY_HOOK_URL),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
