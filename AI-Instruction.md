# Project Context: Serverless Mini Project

## Tech Stack
- **Frontend**: Bootstrap 5 (CDN), Bootstrap Icons (CDN) — 순수 HTML + 바닐라 JS
- **Backend**: Cloudflare Workers + Hono (https://hono.dev)
- **Database**: Cloudflare D1 (SQLite 기반, Workers 네이티브 바인딩)
- **Auth**: JWT (`jose` 라이브러리, HS256 알고리즘)
- **Deployment**: Cloudflare Workers (정적 파일 + API 통합)

## Development Rules

### 1. Frontend
- Bootstrap 5.3.3 CDN, Bootstrap Icons 1.11.3 CDN 고정 사용
- 빌드 도구 없음 — 순수 HTML 파일로 작성
- 페이지별 JavaScript는 HTML 인라인으로 두지 말고 `public/common/js/`에서 관리
- API 호출은 `fetch`만 사용, 동일 오리진이므로 상대 경로 사용 (`/api/...`)
- 인증 토큰은 `localStorage`에 저장, 페이지 로드 시 유효성 검증
- 토큰 만료/없음 → `/login.html` 리다이렉트
- 모바일 우선(Mobile-first) 반응형 기본 적용

### 2. Backend (Hono on Workers)
- Cloudflare Workers 환경 전용 코드 작성 (Node.js 전용 라이브러리 사용 금지)
- `fs`, `net`, `child_process` 등 Node.js 내장 모듈 사용 불가
- 응답은 반드시 JSON: `c.json({ ... }, statusCode)`
- 에러 응답 형식 통일: `{ error: "메시지" }`
- Bindings 타입 명시:
  ```ts
  type Bindings = { JWT_SECRET: string; DB: D1Database };
  const app = new Hono<{ Bindings: Bindings }>();
  ```

### 3. Database (Cloudflare D1 / SQLite)
- D1은 외부 패키지 없이 `env.DB`로 직접 접근
- 반드시 파라미터 바인딩 사용 (SQL 인젝션 방지):
  ```ts
  env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first<User>()
  ```
- SQL 방언은 SQLite (`INTEGER PRIMARY KEY AUTOINCREMENT`, `TEXT`, `datetime('now')`)
- MySQL 문법(`AUTO_INCREMENT`, `VARCHAR`, `NOW()`) 사용 금지
- 외래 키는 SQLite 기본 비활성 — 필요 시 `PRAGMA foreign_keys = ON` 명시

### 4. Auth
- 비밀번호 해싱: Web Crypto API PBKDF2 (iterations: 100,000 / SHA-256)
  - 외부 패키지 없음, Workers 내장 `crypto.subtle` 사용
- JWT 시크릿은 환경변수 `JWT_SECRET`에서만 읽기, 하드코딩 금지
- JWT 만료: 24h
- `.dev.vars`에 `JWT_SECRET` 설정, 프로덕션은 `wrangler secret put JWT_SECRET`

### 5. 환경변수
- 시크릿 (`.dev.vars` / `wrangler secret put`): `JWT_SECRET`
- D1 바인딩은 시크릿이 아닌 `wrangler.jsonc`의 `d1_databases`에 설정

## Instruction
- 새로운 기능 구현 시 Frontend(HTML)와 Backend(Hono 라우트)를 분리하여 제안할 것
- 새 페이지 추가 시 `public/` 에 HTML 파일로 작성
- 새 API 추가 시 `src/index.ts`에 Hono 라우트로 추가
- Bootstrap 디자인은 모바일 우선(Mobile-first) 반응형 기본 적용
- 새 DB 컬럼/테이블 추가 시 `schema.sql`도 함께 업데이트
## Custom Commands
- **Location**: `.claude/commands/`
- **Rule**: 새로운 자동화 스크립트를 작성할 때 위 폴더의 json 파일에 커맨드를 추가할 것