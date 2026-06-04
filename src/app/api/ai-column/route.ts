import { NextRequest, NextResponse } from "next/server";
import { getDailyReportByDate, getLatestDailyReport } from "@/lib/data-access";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const report = date ? await getDailyReportByDate(date) : await getLatestDailyReport();

  if (!report) {
    return NextResponse.json({ error: "AI column not found" }, { status: 404 });
  }

  return NextResponse.json(report.aiColumn);
}

