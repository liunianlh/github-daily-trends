import { NextResponse } from "next/server";
import { getLatestDailyReport } from "@/lib/data-access";

export async function GET() {
  return NextResponse.json(await getLatestDailyReport());
}

