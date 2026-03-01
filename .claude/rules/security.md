# 보안 규칙

## 절대 하지 말 것

- `wrangler.jsonc`에 JWT 시크릿 등 민감한 값 하드코딩 금지
- `.dev.vars` 파일을 git에 커밋하지 말 것 (`.gitignore` 필수)
- JWT 시크릿을 소스코드에 하드코딩 금지
- D1 쿼리에 사용자 입력값 직접 삽입 금지 — 반드시 `.bind()` 사용

## 환경변수 / 바인딩 관리

| 항목 | 종류 | 로컬 | 프로덕션 |
|------|------|------|----------|
| `JWT_SECRET` | Secret | `.dev.vars` | `wrangler secret put JWT_SECRET` |
| `DB` (D1) | Binding | `wrangler.jsonc` (자동) | `wrangler.jsonc` (자동) |

> D1은 연결 문자열이 없음. `database_id`는 시크릿이 아니므로 `wrangler.jsonc`에 기록해도 됨.
> `.dev.vars`에는 `JWT_SECRET`만 필요.

## JWT 규칙

- 알고리즘: `HS256`
- 만료 시간: `24h` (필요 시 짧게 조정)
- 페이로드에 민감 정보(비밀번호, 카드번호 등) 포함 금지
- 검증은 항상 서버에서 수행 (`/api/auth/me`)

## 비밀번호 처리 (D1 연결 후 적용)

- 평문 비밀번호 저장 금지
- 해싱: **Web Crypto API PBKDF2** 사용 (Workers 내장, 외부 패키지 불필요)
  ```ts
  async function hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      keyMaterial, 256
    );
    // salt + hash를 base64로 저장
    const combined = new Uint8Array(salt.length + hash.byteLength);
    combined.set(salt);
    combined.set(new Uint8Array(hash), salt.length);
    return btoa(String.fromCharCode(...combined));
  }
  ```

## CORS 설정

- 현재: `hono/cors`로 전체 허용 (개발 편의)
- 프로덕션 배포 전: 허용 오리진을 Workers 도메인으로 제한:
  ```ts
  app.use("*", cors({
    origin: "https://my-app.workers.dev",
  }));
  ```

## 입력값 검증

- API에서 받는 모든 입력값은 타입 확인 후 사용
- 빈 문자열, null 체크 필수
- 이메일 형식 검증 권장
