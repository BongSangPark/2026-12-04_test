// 경기도 버스도착정보 API 호출과 응답 매핑.
// 응답 필드명은 공공데이터포털 명세 페이지에서 확인되지 않았습니다. 아래 pick 함수들의
// 후보 필드명은 추정입니다. 실제 키로 한 번 호출해 응답을 보고 맞춰 주세요 (mapItem 한 곳만 고치면 됩니다).

import type { ArrivalView } from "./timetable";

export type BusConfig = {
  apiKey?: string;
  stationId?: string;
  routeId?: string;
  staOrder?: string;
};

export type ArrivalResult = {
  mock: boolean;
  arrivals: ArrivalView[];
  fetchedAt: string;
  error?: string;
};

const BASE = "https://apis.data.go.kr/6410000/busarrivalservice/v2/getBusArrivalItemv2";

type RawItem = Record<string, unknown>;

function pickNumber(raw: RawItem, keys: string[]): number | null {
  for (const k of keys) {
    const v = raw[k];
    if (v === undefined || v === null || v === "") continue;
    const n = Number(v);
    if (!Number.isNaN(n)) return n;
  }
  return null;
}

function pickString(raw: RawItem, keys: string[], fallback: string): string {
  for (const k of keys) {
    const v = raw[k];
    if (typeof v === "string" && v.length > 0) return v;
    if (typeof v === "number") return String(v);
  }
  return fallback;
}

/** 원본 항목 -> 화면용 값. 필드명 추정은 여기에만 둡니다. */
export function mapItem(raw: RawItem): ArrivalView {
  // 도착예정 시간: 초 단위 필드면 분으로 바꿉니다.
  const predictSec = pickNumber(raw, ["predictTime1Sec", "arrivalSec1"]);
  const predictMinDirect = pickNumber(raw, ["predictTime1", "predictMin1"]);
  const predictMin =
    predictMinDirect ?? (predictSec !== null ? Math.round(predictSec / 60) : 0);

  return {
    routeName: pickString(raw, ["routeName", "routeNm"], "441"),
    predictMin,
    remainSeats: pickNumber(raw, ["remainSeatCnt1", "remainSeat1", "emptySeat1"]),
  };
}

/** msgBody.itemList 는 객체 하나 또는 배열일 수 있어 둘 다 처리합니다. */
export function extractItems(body: unknown): RawItem[] {
  const list = (body as { msgBody?: { itemList?: unknown } } | null)?.msgBody?.itemList;
  if (!list) return [];
  if (Array.isArray(list)) return list as RawItem[];
  return [list as RawItem];
}

export function hasLiveConfig(cfg: BusConfig): boolean {
  return Boolean(cfg.apiKey && cfg.stationId && cfg.routeId && cfg.staOrder);
}

// 샘플 데이터 (API 키가 없을 때 사용)
export function mockArrivals(): ArrivalView[] {
  return [
    { routeName: "441", predictMin: 4, remainSeats: 12 },
    { routeName: "441", predictMin: 14, remainSeats: 3 },
    { routeName: "441", predictMin: 24, remainSeats: 27 },
  ];
}

export async function fetchArrivals(cfg: BusConfig, now: Date = new Date()): Promise<ArrivalResult> {
  const fetchedAt = now.toISOString();
  if (!hasLiveConfig(cfg)) {
    return { mock: true, arrivals: mockArrivals(), fetchedAt };
  }

  const params = new URLSearchParams({
    serviceKey: cfg.apiKey as string,
    stationId: cfg.stationId as string,
    routeId: cfg.routeId as string,
    staOrder: cfg.staOrder as string,
    format: "json",
  });

  try {
    const res = await fetch(`${BASE}?${params.toString()}`, { cache: "no-store" });
    if (!res.ok) {
      return { mock: false, arrivals: [], fetchedAt, error: `API 응답 오류 ${res.status}` };
    }
    const body = (await res.json()) as unknown;
    const arrivals = extractItems(body).map(mapItem);
    return { mock: false, arrivals, fetchedAt };
  } catch (e) {
    return {
      mock: false,
      arrivals: [],
      fetchedAt,
      error: e instanceof Error ? e.message : "알 수 없는 오류",
    };
  }
}
