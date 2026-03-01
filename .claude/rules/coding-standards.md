# 코딩 규칙

## TypeScript

- 모든 파일은 TypeScript (`.ts`) 사용
- `any` 타입 사용 금지 — 명시적 타입 또는 `unknown` 사용
- Hono Bindings 타입은 파일 상단에 명시 (D1 바인딩 포함):
  ```ts
  type Bindings = {
    JWT_SECRET: string;
    DB: D1Database;        // Cloudflare D1 네이티브 바인딩
  };
  const app = new Hono<{ Bindings: Bindings }>();
  ```

## Hono API 규칙

- 라우트는 기능별 그룹화: `/api/auth/*`, `/api/users/*` 등
- 에러 응답은 항상 JSON + 적절한 HTTP 상태코드:
  ```ts
  return c.json({ error: "메시지" }, 401);
  ```
- 성공 응답도 항상 JSON:
  ```ts
  return c.json({ data: result });
  ```
- 환경변수/바인딩은 `c.env`에서 접근, 하드코딩 금지

## D1 쿼리 규칙

- 반드시 파라미터 바인딩 사용 (SQL 인젝션 방지):
  ```ts
  // 올바른 방법
  const user = await c.env.DB
    .prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first<User>();

  // 금지: 문자열 직접 삽입
  // .prepare(`SELECT * FROM users WHERE email = '${email}'`)
  ```
- 결과 타입은 명시적으로 제네릭 지정: `.first<User>()`, `.all<User>()`
- INSERT 후 결과 확인: `result.success` 체크

## D1 SQLite 문법 (MySQL과 다른 점)

```sql
-- 테이블 생성
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,  -- NOT INT AUTO_INCREMENT
  email         TEXT UNIQUE NOT NULL,               -- NOT VARCHAR(255)
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  created_at    TEXT DEFAULT (datetime('now'))       -- NOT TIMESTAMP DEFAULT NOW()
);
```

## 파일 구조 규칙

```
src/
├── index.ts      # 앱 진입점, 라우트 등록
├── db.ts         # D1 쿼리 함수 모음 (추가 예정)
├── auth.ts       # 인증 관련 유틸 함수 (추가 예정)
└── middleware.ts # 커스텀 미들웨어 (추가 예정)

public/
├── login.html
├── dashboard.html
└── (추가 페이지들)

schema.sql        # D1 테이블 정의 (프로젝트 루트)
```

## 주석 규칙

- TODO 항목은 반드시 이유와 함께 작성:
  ```ts
  // TODO: D1 연결 후 DB 조회로 교체
  ```
- 임시 코드(Mock)는 `// ─── 임시 ───` 로 구분하여 표시

## Git 커밋 메시지 규칙

- 모든 커밋 메시지는 **날짜 + 작업 내용**을 포함해서 작성
- 권장 형식:
  ```txt
  YYYY-MM-DD type: 작업 요약
  ```
- `type` 예시: `feat`, `fix`, `docs`, `refactor`, `chore`, `test`
- 예시:
  ```txt
  2026-03-01 feat: 로그인/대시보드 인라인 JS를 common 폴더로 분리
  2026-03-01 docs: 배포 수기 가이드 및 GitHub 업로드 가이드 추가
  ```

## HTML/Bootstrap 규칙

- Bootstrap 버전: `5.3.3` (CDN 고정)
- Bootstrap Icons 버전: `1.11.3` (CDN 고정)
- 인라인 스타일은 Bootstrap으로 해결 안 되는 경우만 `<style>` 태그에 작성
- 페이지별 공통 레이아웃은 향후 템플릿 분리 예정
