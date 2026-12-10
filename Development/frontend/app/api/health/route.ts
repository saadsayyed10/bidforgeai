import { healthCheckAPI } from "@/api/health.api";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest) {
  const res = NextResponse;
  try {
    const data = await healthCheckAPI();

    return res.json({ health: data.status, message: "OK" });
  } catch (error: any) {
    return res.json({ health: 500, message: error.message });
  }
}
