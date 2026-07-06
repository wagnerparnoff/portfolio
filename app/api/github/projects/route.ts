import { NextResponse } from "next/server";
import { getGitHubProjects } from "@/lib/github-projects";

export async function GET() {
  try {
    const payload = await getGitHubProjects();
    const statusCode =
      payload.status === "rate_limited" ? 429 : payload.status === "error" ? 500 : 200;

    return NextResponse.json(payload, {
      status: statusCode,
      headers: {
        "Cache-Control": "s-maxage=600, stale-while-revalidate=1200",
      },
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        username: "wagnerparnoff",
        syncedAt: new Date().toISOString(),
        filters: [],
        projects: [],
        message: "Unable to load GitHub projects right now.",
      },
      { status: 500 },
    );
  }
}
