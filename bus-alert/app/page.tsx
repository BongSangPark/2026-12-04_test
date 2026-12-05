import timetable from "@/data/timetable-441.json";
import { WINDOW_END, WINDOW_START, inWindow } from "@/lib/timetable";
import { LiveArrivals } from "./live-arrivals";

export const dynamic = "force-dynamic";

export default function Page() {
  const departures: { time: string; note?: string }[] = timetable.departures;
  const inRange = departures.filter((d) => inWindow(d.time));

  return (
    <main className="wrap">
      <h1>441번 출근 버스</h1>
      <p className="sub">
        {timetable.from} → {timetable.to} · {WINDOW_START}~{WINDOW_END} 도착 기준
      </p>

      <section>
        <h2>실시간 도착 정보</h2>
        <LiveArrivals />
      </section>

      <section>
        <h2>
          {WINDOW_START}~{WINDOW_END} 시간표
        </h2>
        {inRange.length === 0 ? (
          <p className="muted">
            아직 시간표가 없습니다. <code>data/timetable-441.json</code>의 departures에 시각을 추가하세요.
          </p>
        ) : (
          <ul className="times">
            {inRange.map((d) => (
              <li key={d.time}>
                <strong>{d.time}</strong>
                {d.note ? <span className="muted"> {d.note}</span> : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
