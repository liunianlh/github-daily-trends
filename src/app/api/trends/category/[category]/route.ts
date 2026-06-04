import { NextResponse } from "next/server";
import { CATEGORY_LABELS } from "@/lib/categories";
import { getProjectsByCategory } from "@/lib/data-access";
import type { CategoryId } from "@/lib/types";

export async function GET(_request: Request, { params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;

  if (!Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, category)) {
    return NextResponse.json({ error: "Unknown category" }, { status: 404 });
  }

  return NextResponse.json({
    category,
    label: CATEGORY_LABELS[category as CategoryId],
    items: await getProjectsByCategory(category as CategoryId)
  });
}

