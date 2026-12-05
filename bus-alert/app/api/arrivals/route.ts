import { NextResponse } from "next/server";
import { fetchArrivals, type BusConfig } from "@/lib/bus-api";
import { formatArrivalLine } from "@/lib/timetable";

export const dynamic = "force-dynamic";

function readConfig(): BusConfig {
  return {
    apiKey: process.env.BUS_API_KEY || undefined,
    stationId: process.env.BUS_STATION_ID || undefined,
    routeId: process.env.BUS_ROUTE_ID || undefined,
    staOrder: process.env.BUS_STA_ORDER || undefined,
  };
}

export async function GET() {
  const now = new Date();
  const result = await fetchArrivals(readConfig(), now);
  return NextResponse.json({
    mock: result.mock,
    fetchedAt: result.fetchedAt,
    error: result.error ?? null,
    arrivals: result.arrivals.map((a) => ({
      ...a,
      line: formatArrivalLine(a, now),
    })),
  });
}
