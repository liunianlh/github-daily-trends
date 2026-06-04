import { NextResponse } from "next/server";
import { getProjectBySlug } from "@/lib/data-access";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;
  const project = await getProjectBySlug(owner, repo);

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json(project);
}
