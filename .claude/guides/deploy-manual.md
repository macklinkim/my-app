# 수기 배포 매뉴얼 (Cloudflare Workers + Pages)

이 문서는 자동 배포(Git 연동) 없이, 사람이 직접 배포할 때 사용하는 절차입니다.

---

## 0. 사전 준비

```bash
cd my-app

# 로그인/계정 확인
wrangler whoami
```

확인 항목:
- `wrangler.jsonc`에 `d1_databases` 바인딩 설정 존재
- `.dev.vars`는 로컬 전용이며 배포에 포함되지 않음
- 프로덕션 시크릿은 `wrangler secret put`으로 관리

---

## 1. Workers 수기 배포 (CLI)

### 1-1. 프로덕션 D1 스키마 적용

```bash
cd my-app
wrangler d1 execute my-app-db --file=./schema.sql
```

### 1-2. 시크릿 등록/갱신

```bash
cd my-app
wrangler secret put JWT_SECRET
```

### 1-3. Worker 배포

```bash
cd my-app
wrangler deploy
```

배포 후 확인:

```bash
wrangler deployments list
wrangler tail
```

---

## 2. Workers 수기 배포 (Dashboard)

1. Cloudflare Dashboard 접속
2. `Workers & Pages` 진입
3. 대상 Worker 선택
4. `Settings`에서 환경변수/시크릿 확인
5. 필요 시 `D1` 바인딩 연결 상태 확인
6. 코드 업로드 방식(에디터/압축)으로 새 버전 배포
7. 배포 후 `Deployments`에서 활성 버전 확인

권장: 실제 배포는 재현성과 추적성을 위해 CLI(`wrangler deploy`) 사용

---

## 3. Pages 수기 배포 (Direct Upload)

정적 사이트를 Pages로 별도 운영할 때의 수기 절차입니다.

### 3-1. 산출물 준비

정적 파일 루트 예시:
- 빌드 없음: `my-app/public`
- 빌드 있음: 프레임워크 산출물 디렉터리 (`dist`, `build` 등)

### 3-2. Dashboard 업로드

1. Cloudflare Dashboard → `Workers & Pages`
2. Pages 프로젝트 선택(없으면 새로 생성)
3. `Create deployment` 또는 `Upload assets` 선택
4. 산출물 폴더 업로드
5. 환경변수 필요 시 Pages 프로젝트 `Settings > Environment variables`에서 설정
6. 배포 완료 후 제공 URL 확인

---

## 4. Pages 수기 배포 (CLI - Wrangler)

```bash
cd my-app

# 정적 폴더를 Pages 프로젝트로 직접 배포
wrangler pages deploy ./public --project-name <pages-project-name>
```

필요 시 브랜치 지정:

```bash
wrangler pages deploy ./public --project-name <pages-project-name> --branch main
```

---

## 5. 권장 운영 패턴

- API(인증/D1 포함): Workers로 배포
- 정적 프론트: Pages로 배포
- 동일 도메인 구성 시:
  - `app.example.com` → Pages
  - `api.example.com` → Workers
- CORS 사용 시 허용 오리진을 프론트 도메인으로 제한

---

## 6. 배포 후 점검 체크리스트

- [ ] 로그인 API 정상 (`POST /api/auth/login`)
- [ ] 인증 API 정상 (`GET /api/auth/me`)
- [ ] 대시보드 접근 시 토큰 검증 정상 동작
- [ ] D1 읽기/쓰기 정상
- [ ] 브라우저 콘솔 에러 없음
- [ ] `wrangler tail`에서 치명적 에러 없음

---

## 7. 자주 쓰는 명령어

```bash
# Worker 배포
wrangler deploy

# Worker 실시간 로그
# `wrangler tail`: 배포된 Worker에서 발생하는 요청/에러 로그를 실시간 스트리밍으로 확인
# 배포 직후 4xx/5xx, 예외 스택, 요청 흐름 점검에 사용
wrangler tail

# D1 쿼리
wrangler d1 execute my-app-db --command="SELECT COUNT(*) FROM users"

# Pages 수기 배포
wrangler pages deploy ./public --project-name <pages-project-name>
```
