# BrainEcho Site 변경 이력

버전 태그(vX.Y.Z)와 1:1 대응됩니다. `git tag -l -n` 으로 각 버전 요약을 즉시 확인할 수 있습니다.

## 미배포
- [보안] Next.js 16.2.4 → 16.5.3 및 의존성 잠금 갱신 — `npm audit` 취약점 7건 → 0건
- [문서] README·개요·복구·워크플로 문서를 실제 운영 방식(Cloudflare Pages, 태그 배포)에 맞추고 내부 환경 정보 제거
- [수정] Footer — 연결되지 않은 `개인정보처리방침`·`이용약관` 링크 제거, `Contact` 바로가기 대상 지정
- [수정] Services — GVC App V3.0의 지난 연도 표기(2026) 삭제
- [정리] `sync_notices.py` 고정 경로·DB 이름 제거 (`NOTICE_DB_NAME` 환경변수 필요)
- [정리] 사용하지 않는 `ADMIN_PASSWORD` 예시 제거, `package.json` 버전 4.3.0 정합

## v4.3.0 — 2027-01-01
- [추가] **2027 새해 인사 팝업** — `src/components/NewYearPopup.tsx` (page.tsx 하단 마운트)
  - 카피: “2027 NEW YEAR GREETING” / “2027, 기술과 생태가 공존하는 내일” / “(주)브레인에코는 신뢰할 수 있는 AI 역량으로 지속 가능한 성장을 만들어가겠습니다. 새해 복 많이 받으세요.” / “2027. 01”
  - 비주얼: 브랜드 블루(#0047AB)→틸(#00BFA5)→그린 웨이브 SVG(외부 라이브러리 0), "내일" 틸 포인트
  - 노출 기간: 2027-01-01 ~ 2027-01-31 (KST) — 기간 외 자동 미노출
  - “오늘 하루 보지 않기” → `localStorage["brainecho-newyear-2027-hidden"]`에 당일(KST) 날짜 저장 → 자정 경과 후 재노출, 저장소 차단 환경에서도 정상 노출
  - 접근성: `role="dialog"` + `aria-modal` + `aria-labelledby/describedby`, 포커스 트랩·ESC 닫기·포커스 복원, 배경 스크롤 잠금, 키보드 포커스 링
  - 모션: `prefers-reduced-motion` 시 전환·웨이브 모션 정지(BAOS-MOTION-001), 외부 의존성 0
  - 반응형: 모바일 358px 폭 수용, 카드 `overflow-hidden` + 내부 스크롤로 짧은 뷰포트 대응
- [검증] **팝업 전용 동작 검증 스크립트** `scripts/ny-popup-verify.cjs` — 9/9 통과 (노출·문구·스크롤 잠금·ESC·오늘 하루 보지 않기·재방문 미노출·모바일 수용·reduced-motion·콘솔 에러 0)
- [참고] 기존 Hero `WaveBars`의 하이드레이션 경고(개발 모드)는 본 변경과 무관한 사전 존재 이슈 — 미수정

## v4.2.3 — 2026-12-10
- [수정] **IP 현황(Evidence) 기간별 정렬** — 유형 묶음 순서 → 연도 기준 최신순(내림차순) 나열
  - `ipList.sort((a,b) => b.yr.localeCompare(a.yr))` 적용 (동일 연도는 기존 순서 유지)
  - 순서: 2026.12 상표출원 → 2026.05 특허 3건 → 2026.04 상표등록 2건

## v4.2.2 — 2026-12-10
- [수정] **IP 현황(Evidence) — 수평 나열 + 번호 표기 제거**
  - 특허·상표 목록을 카드 3단 적층 → 1행 수평 형식 `[유형] 제목 연도`로 정리
  - 출원·등록번호(No.10-xxxx / 제40-xxxx호) 표기 삭제, 데이터는 소스에 보관
- [추가] **상표출원 1건** — AI 기반 디지털 헬스케어 사업 확장을 위한 핵심 브랜드 (2026.12, 출원번호 40-2026-0261639)
- [수정] **IP 카운트 갱신** — Evidence KPI `3+4` → `3+5`, Hero `IP (특허·상표)` 7 → 8, 서브카피 `4 Trademarks` → `5 Trademarks`

## v4.2.1 — 2026-11-24
- [수정] **Footer** — 영문 사업장 주소 삭제 (`83 Songi-ro, Songpa-gu, Seoul, Korea`)
  - Contact 섹션에서 주소 라인 제거, 이메일(`info@brainecho.kr`)만 유지

## v4.2.0 — 2026-08-30
- [추가] **경량 오프닝 파티클 (Hero Canvas 2D)** — Hero 배경에 뉴런 노드·연결선 파티클 애니메이션
  - 음성 파형 + 뉴런 네트워크 모션을 은은하게 표현 — 라이트 브랜드 유지 (다크모드 전환 없음)
  - Canvas 2D 자체 구현 — tsParticles/Three.js 등 외부 라이브러리 0 (의존성 0 원칙)
  - BAOS-MOTION-003: `next/dynamic(ssr:false)` 동적 import → 전용 청크 4KB로 분리, LCP 영향 0
  - BAOS-MOTION-001: `prefers-reduced-motion` 사용자 → 정적 프레임 1장만 렌더, 면적 기반 파티클 밀도(모바일 자동 감소)
- [검증] BQAE 동작 검증 **13/13 통과** (신규: 캔버스 존재·실제 드로잉·동적 로딩·61fps)
- [검증] 번들 JS gzip 199.1KB (v4.1.0 대비 +2.2KB, 200KB 기준 내) — BAOS-MOTION-002 기록
- [검증] BAOS-HTML-001/002/004 구조 검증 통과 (div 303=303, section 7=7)

## v4.1.0 — 2026-08-30
- [추가] **사업분야 확장형 카드(Expand & Close)** — Services 섹션 인터랙티브 개편
  - 미니멀 카드 4개 → 클릭 시 전체 화면 다이얼로그로 확장 → 플랫폼 상세·시장 지표 표시 → 닫기
  - 접근성: ESC 닫기, 포커스 트랩, 포커스 복원, `role="dialog"`+`aria-modal`+`aria-expanded`, 배경 스크롤 잠금
- [추가] **기술 레이어 구조(Layered Open)** — Technology 섹션
  - AI Inference → Data Infra → Cloud Ops → Security 4개 레이어가 스크롤 시 아래에서 위로 열림, 호버/클릭 시 상세 펼침
  - CSS 3D(perspective/translateZ) 기반 — WebGL/Three.js 의존성 0
- [추가] **BQAE 모션·UX 규칙군 문서화** — docs/06-bqae-motion.md (BAOS-MOTION-001~003, BAOS-UX-001~003)
- [추가] **BQAE 검증 스크립트** — scripts/bqae-verify.cjs (Playwright 동작 검증: 확장/닫기/ESC/포커스 트랩/console 에러/reduced-motion)
- [수정] **연혁(History)** — AI 핀테크 시스템 개발 날짜 2026.05 → **2026.07** (핵심성과 표시 삭제), 공식 홈페이지 전면 리뉴얼 항목 삭제
- [검증] BAOS-HTML-001/002/004 구조 검증 통과 · BQAE 동작 검증 10/10 통과 · 번들 JS gzip 196.9KB (< 200KB 기준)
- [운영] 구현 기술은 의존성 0 원칙(CSS transition/Canvas) — GSAP·Three.js 미도입

## v4.0.0 — 2026-08-29
- [추가] 사업분야(Business Areas) 4개 영역 체계로 재구성 — Services 섹션 전면 개편
  - 01 AX — Healthcare AI (음향 스크리닝 엔진 · 음성-뇌파 이중 바이오마커 / Voice Biomarker · EEG Fusion · Edge AI)
  - 02 DX — Intelligence AI (하이브리드 RAG 파이프라인 · 법률·시장·지식 SaaS / Hybrid RAG · Time-Series · Vector DB)
  - 03 R&D — 도메인 범용 AI 추론 연구 (전이 표현 추출 · 금융·회계·인사·공공·품질 분석모델 / Representation Learning · Anomaly Detection)
  - 04 CONSULTING — 공공·정책 (B2G 진입 전략 · 재정투자 타당성 · 지방재정 투자심사 / Public Policy · B2G · Governance)
- [추가] 연혁(History) 섹션 신설 — 기업부설연구소(2025.02) → 벤처인증(2026.03) → 상표(2026.04) → 특허(2026.05) → **AI 핀테크 시스템 개발(빅데이터 분석시스템, 2026.05)** → 홈페이지 리뉴얼(2026.08)
- [추가] 프로젝트 분석 결과 반영 — BAOS·BHCM·BSAP·GOV·Project Factory 등 기술사업 매핑, 시장 보완자료(Mordor·GMI 등) 수집
- [수정] About/Hero/Footer/layout 메타데이터 — 4개 사업분야(AX·DX·R&D·CONSULTING) 일관 체계로 업데이트
- [수정] Technology: AI Core 14+ 시스템 · 4 Business Areas 표현으로 갱신
- [운영] 베이스라인 태그 `baseline-v3.0.0` 생성 — 업데이트 전 상태(v3.0.0) 복원 기준점 (restore.sh v3.0.0)

## v3.0.0 — 2026-08-07
- [전환] 정적 사이트 export (`output: "export"`) — 서버 의존성 제거
- [삭제] 관리자 페이지(/admin) + 공지사항 API 라우트 → 정적 notices.json 전환
- [추가] 브랜드 로고 (brand-logo.png/jpg)
- [추가] Technology: AI Ecosystem 아키텍처 다이어그램(SVG) 전면 재작성
- [추가] Evidence: IP 포트폴리오(특허 3·상표 2), SCI 논문 테이블, 인증 현황
- [수정] Hero/About/Services/Contact/Footer/Header 전면 리워크 — 실제 회사 콘텐츠 반영
- [수정] 공지사항 1건 — "(주)브레인에코 공식 홈페이지 새롭게 오픈"
- [운영] Cloudflare Pages 배포 스크립트(sync_notices.py + wrangler) 추가
- [운영] 버전관리 체계 도입: 태그 기반 릴리스, CHANGELOG, restore.sh

## v2.1.0 — 2026-05-20
- 마일스톤 타임라인 재구성
- 특허/상표권 섹션 추가
- 섹션 간격 50% 축소

## v2.0.0 — 2026-04-30
- 브랜드 컬러 업데이트
- 실제 회사 콘텐츠 반영
- SVG 그래픽 + Technology/Evidence 섹션 추가

## v0.1.0 — 2026-04-30
- Next.js 16 + TypeScript + Tailwind CSS v4 기반 구축
- Hero, About, Services, Header 컴포넌트
- 관리자 페이지 (/admin) + 공지사항 API
- docs/ 매뉴얼 신규 작성
