// 시각 계산과 표시 형식만 담당합니다. 외부 호출 없음.

export const WINDOW_START = "07:00";
export const WINDOW_END = "07:30";

/** "HH:MM" -> 자정 기준 분 */
export function toMinutes(hhmm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) throw new Error(`잘못된 시각 형식: ${hhmm}`);
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) throw new Error(`범위를 벗어난 시각: ${hhmm}`);
  return h * 60 + min;
}

/** 시작 <= t <= 끝 인지 확인 (양 끝 포함) */
export function inWindow(hhmm: string, start = WINDOW_START, end = WINDOW_END): boolean {
  const t = toMinutes(hhmm);
  return t >= toMinutes(start) && t <= toMinutes(end);
}

/** 서울 시간 기준 "HH:MM" 문자열 */
export function seoulClock(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/** now 기준 minutes분 뒤의 서울 시각 "HH:MM" */
export function clockAfter(now: Date, minutes: number): string {
  return seoulClock(new Date(now.getTime() + minutes * 60_000));
}

export type ArrivalView = {
  routeName: string;
  predictMin: number;
  remainSeats: number | null;
};

/** 화면과 문자열 출력에 쓰는 한 줄 형식 */
export function formatArrivalLine(a: ArrivalView, now: Date): string {
  const at = clockAfter(now, a.predictMin);
  const seats = a.remainSeats === null ? "빈자리 정보 없음" : `빈자리 ${a.remainSeats}석`;
  return `[${a.routeName}] ${at} 도착 · ${a.predictMin}분 후 · ${seats}`;
}
