import { NextRequest, NextResponse } from "next/server";
import { getLatestDailyReport } from "@/lib/data-access";

export async function GET(request: NextRequest) {
  const range = request.nextUrl.searchParams.get("range") === "30d" ? "30d" : "7d";
  const report = await getLatestDailyReport();

  return NextResponse.json({
    range,
    dataDate: report.dataDate,
    items: report.trendInsights
  });
}

