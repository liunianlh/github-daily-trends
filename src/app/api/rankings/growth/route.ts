import { NextRequest, NextResponse } from "next/server";
import { getGrowthRanking } from "@/lib/data-access";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  return NextResponse.json({ items: await getGrowthRanking(date) });
}

