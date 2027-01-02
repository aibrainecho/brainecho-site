# BrainEcho 공식 웹사이트

## 개요
AI 기반 음성 분석 기술 기업 BrainEcho의 공식 웹사이트.

## 기술 스택
- **Framework**: Next.js 16 (App Router, `output: "export"`)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **배포**: Cloudflare Pages (project: `brainecho-website`)

## 구조
```
src/app/          — 페이지
src/components/   — Header, Hero, About, Services 등
data/             — 공지사항 원본 (notices.json)
public/           — 정적 자산
```

## 실행
```bash
npm run dev    # 개발
npm run build  # 빌드 (out/)
```
