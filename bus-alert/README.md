# 441번 출근 버스

의왕 내손동 → 강남역 441번 버스의 7:00~7:30 시간표와 실시간 도착·빈자리 정보를 보여주는 Next.js 앱입니다. (문자 알림은 제외했습니다.)

## 로컬 실행

```powershell
cd bus-alert
npm install
Copy-Item .env.example .env.local
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다. `BUS_API_KEY`가 비어 있으면 샘플 데이터가 표시됩니다.

## 설정할 값

| 변수 | 내용 |
| --- | --- |
| `BUS_API_KEY` | 공공데이터포털 "경기도_버스도착정보 조회" 활용신청 후 발급받은 인증키 |
| `BUS_STATION_ID` | 내손동 정류소 ID (경기도 정류소 조회 API로 확인) |
| `BUS_ROUTE_ID` | 441번 노선 ID |
| `BUS_STA_ORDER` | 441번 노선에서 해당 정류소의 순번 |

## 시간표 입력

`data/timetable-441.json`의 `departures`에 내손동 출발 시각을 추가합니다. 7:00~7:30 사이 시각만 화면에 표시됩니다.

```json
{ "time": "07:10", "note": "" }
```

## Vercel 배포

1. https://vercel.com 에서 GitHub 저장소로 이 폴더를 Import합니다. (Root Directory를 `bus-alert`로 지정)
2. Settings → Environment Variables에 위 4개 변수를 추가합니다.
3. Deploy를 누릅니다. 이후 변경 사항은 `git push`로 자동 배포됩니다.

## 테스트

```powershell
npm test
npm run typecheck
```

## 확인이 필요한 부분

- 경기도 버스도착정보 API의 **응답 필드명**은 공식 명세 페이지에서 확인되지 않았습니다. `lib/bus-api.ts`의 `mapItem`에 추정 필드명이 들어 있으니, 실제 키로 응답을 한 번 보고 맞춰 주세요.
- 호출 URL의 오퍼레이션 이름(`getBusArrivalItemv2`)도 추정입니다. 응답이 오류면 여기부터 확인하세요.
