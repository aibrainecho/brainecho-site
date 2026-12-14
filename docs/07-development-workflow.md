# 개발 워크플로 (브랜치 · PR · CI · 배포)

> 2026-12-14 S2 단계에서 확립. main 직접 push는 차단되어 있으며 모든 변경은 PR을 거칩니다.

## 1. 브랜치 규칙

| 브랜치 | 용도 | 보호 |
|---|---|---|
| `main` | 운영 코드 | ruleset `main-protection` 적용 |
| `feature/*` | 작업 단위 | 없음 |

- `main` 직접 push **불가** (ruleset: pull_request 필수)
- Force push · 브랜치 삭제 **불가**
- 병합 방식은 **squash만** 허용 (`allowed_merge_methods: ["squash"]`)

## 2. 작업 순서

```bash
# 1) 최신 main 확보
git checkout main && git pull origin main

# 2) 작업 브랜치 생성
git checkout -b feature/<주제>

# 3) 작업 후 커밋
git add -A && git commit -m "feat: ..."

# 4) push
git push -u origin feature/<주제>

# 5) PR 생성
gh pr create --base main --head feature/<주제> --title "..." --body "..."

# 6) CI 통과 확인
gh pr checks

# 7) squash 병합
gh pr merge --squash --delete-branch
```

## 3. CI

- 워크플로: `.github/workflows/ci.yml`
- 필수 검사 이름: **`build`**
- 단계: `npm ci` → `npm run build` → `out/index.html`·`out/notices.json` 존재 확인
- `npm run lint`는 **advisory(비차단)** — 기존 코드에 오류 9건이 있어 게이트에서 제외
  - 린트 부채 정리 후 `continue-on-error`를 제거하고 필수 게이트로 승격 예정

## 4. 배포

| 항목 | 내용 |
|---|---|
| 대상 | Cloudflare Pages `brainecho-website` |
| Production | 태그 `v*.*.*` push → GitHub Actions → Environment `production` 승인 |
| 로컬 수동 배포 | **불가** (Cloudflare 토큰을 Gateway 환경에서 제거) |
| 롤백 1순위 | Cloudflare 이전 Production 배포로 복구 |

## 5. 버전 관리

- 배포 시 `git tag -a vX.Y.Z -m "요약"` 생성 후 push
- `docs/05-changelog.md` 갱신 필수 (태그와 1:1 대응)
- 복원: `./scripts/restore.sh vX.Y.Z`

## 6. 알려진 한계

| 한계 | 내용 |
|---|---|
| ruleset 삭제 가능 | 저장소 소유자 계정은 API로 ruleset을 삭제할 수 있음 → 실수 방지용이지 악의적 우회 방지용이 아님 |
| 워크플로 파일 수정 | `.github/workflows/**` 변경 PR은 사람이 직접 검토할 것 (CI 약화 방지) |
| 태그 보호 | 배포 워크플로 도입 시 태그 ruleset 병행 적용 필요 |
