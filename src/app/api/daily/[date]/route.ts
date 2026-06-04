import { NextResponse } from "next/server";
import { getDailyReportByDate } from "@/lib/data-access";

export async function GET(_request: Request, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const report = await getDailyReportByDate(date);

  if (!report) {
    return NextResponse.json({ error: "Daily report not found" }, { status: 404 });
  }

  return NextResponse.json(report);
}

