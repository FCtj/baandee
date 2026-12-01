# BaanDee 지도 매물 (프로토타입)

라오스 부동산·숙소·중고 매물을 지도에서 찾는 사이트의 프로토타입입니다.
매물, 이름, 연락처, 가격은 모두 예시입니다.

주소: https://baandee.needslab.co.kr

## 파일 구성

| 파일 | 내용 |
|---|---|
| index.html | 화면 구성과 디자인 |
| app.js | 지도 엔진, 매물 목록, 필터, 등록·관리자 기능 |
| i18n.js | 7개 언어 문구 (라오어, 한국어, 영어, 중국어, 태국어, 베트남어, 일본어) |
| map.json | 라오스 마을·구역 경계 데이터 (5개 도시) |
| qrcode.min.js | QR 코드 생성 (MIT 라이선스) |

지도 라이브러리(Leaflet 등)는 쓰지 않습니다. app.js 안의 작은 캔버스 엔진(약 11KB)이
OpenStreetMap 무료 지도 타일을 직접 그립니다.

## GitHub Pages에 올리는 방법

1. GitHub에서 새 저장소를 만듭니다. 예: `baandee`
2. 저장소 화면에서 **Add file → Upload files**를 눌러 이 폴더의 파일 5개를 올리고 Commit 합니다.
3. **Settings → Pages**에서 Branch를 `main`, 폴더를 `/ (root)`로 고르고 Save 합니다.
4. 1~2분 뒤 `https://<GitHub 아이디>.github.io/baandee/` 에서 열립니다.

현재는 커스텀 도메인 `baandee.needslab.co.kr`로 연결돼 있습니다.
가비아 DNS에 `CNAME baandee → fctj.github.io.` 레코드가 있고, 저장소에 `CNAME` 파일이 있으며, HTTPS가 켜져 있습니다.

## 지도 업체 바꾸기

app.js의 `TILE_URL` 한 줄만 바꾸면 됩니다. 예를 들어 MapTiler 키를 받았다면:

```js
const TILE_URL = (z, x, y) => `https://api.maptiler.com/maps/streets-v2/256/${z}/${x}/${y}.png?key=내키`;
```

## 알아둘 점

- OpenStreetMap 기본 타일은 무료지만 소규모·테스트용입니다. 방문자가 많아지면 정책상 차단될 수 있으니
  그때는 유료 타일이나 직접 호스팅으로 바꿔야 합니다.
- 지도 왼쪽 아래 `© OpenStreetMap` 표기는 이용 조건이라 지우면 안 됩니다.
  처음 5초 동안(또는 지도를 처음 만질 때까지) 보이다가 ⓘ 버튼으로 접히는데, 이는 OSM 표기 가이드가 허용하는 방식입니다.
- 타일을 불러오지 못하면(오프라인, 차단 등) 내장된 마을 경계 지도로 자동 전환됩니다.
- 서버가 없어서 매물 등록, 승인, 찜 내역은 그 브라우저에만 저장됩니다.
- 관리자 데모 비밀번호: `demo` / 샘플 접근 코드: `RVBK7Q2M`(중개인), `LNTN4H8P`(숙소 오너)

## 데이터 출처

- 지도 타일: © OpenStreetMap contributors
- 마을·구역 경계: douangtavanh/building-map-laos (MIT)
- 강: Natural Earth (퍼블릭 도메인)
