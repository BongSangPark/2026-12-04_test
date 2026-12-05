"use client";

import { useEffect, useState } from "react";

type Arrival = {
  routeName: string;
  predictMin: number;
  remainSeats: number | null;
  line: string;
};

type Payload = {
  mock: boolean;
  fetchedAt: string;
  error: string | null;
  arrivals: Arrival[];
};

const REFRESH_MS = 30_000;

export function LiveArrivals() {
  const [data, setData] = useState<Payload | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const res = await fetch("/api/arrivals", { cache: "no-store" });
        const json = (await res.json()) as Payload;
        if (alive) {
          setData(json);
          setFailed(false);
        }
      } catch {
        if (alive) setFailed(true);
      }
    }
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (failed) return <p className="error">도착 정보를 불러오지 못했습니다.</p>;
  if (!data) return <p className="muted">불러오는 중…</p>;

  return (
    <>
      {data.mock ? (
        <p className="notice">샘플 데이터입니다. BUS_API_KEY 등 환경변수를 설정하면 실시간 정보가 표시됩니다.</p>
      ) : null}
      {data.error ? <p className="error">{data.error}</p> : null}
      {data.arrivals.length === 0 ? (
        <p className="muted">도착 예정 버스가 없습니다.</p>
      ) : (
        <ul className="arrivals">
          {data.arrivals.map((a, i) => (
            <li key={i}>{a.line}</li>
          ))}
        </ul>
      )}
      <p className="muted small">갱신 {new Date(data.fetchedAt).toLocaleTimeString("ko-KR")} · 30초마다 자동 갱신</p>
    </>
  );
}
