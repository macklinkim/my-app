# 프로젝트 셋업 기록

## 프로젝트 생성 (2026-03-01)

### 생성 방법
```bash
npm create cloudflare@latest my-app
# 선택: Framework Starter → Hono
```

> **주의**: 대화형 선택에서 "Application Starter"가 아닌 **"Framework Starter"** 선택 후
> 다음 단계에서 **"Hono"** 선택해야 함

### 설치된 패키지
- `hono` — Cloudflare Workers 전용 API 프레임워크
- `jose` — JWT 발급/검증 라이브러리 (Workers 환경 호환)

```bash
npm install jose
```

> D1은 Workers 네이티브 바인딩이므로 별도 패키지 설치 불필요

### 환경 설정 파일
- `wrangler.jsonc` — 이 프로젝트는 `wrangler.toml` 대신 JSONC 형식 사용
- `.dev.vars` — 로컬 환경변수 (`JWT_SECRET` 등), 절대 git에 올리면 안 됨
- D1 `database_id`는 `wrangler.jsonc`에 기록 (시크릿 아님)

### DB 결정: PlanetScale → Cloudflare D1
- **이유**: 데모 프로젝트에 유료 외부 서비스 불필요
- D1은 Cloudflare 무료 플랜 포함, Workers와 네이티브 연동
- 별도 패키지/연결 문자열 불필요, `env.DB`로 바로 접근

### Windows 환경 이슈 해결 이력
1. `wrangler dev` 실행 시 `0xc0000005 Access Violation` 오류 발생
2. **원인**: Microsoft Visual C++ 재배포 패키지 미설치
3. **해결**: `https://aka.ms/vs/17/release/vc_redist.x64.exe` 설치

---

## 구현된 기능

### API (src/index.ts)
| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | /api/auth/login | 로그인, JWT 발급 |
| GET | /api/auth/me | 현재 유저 정보 (토큰 필요) |
| POST | /api/auth/logout | 로그아웃 (클라이언트 토큰 삭제) |

### 페이지 (public/)
| 파일 | URL | 설명 |
|------|-----|------|
| login.html | /login.html | 로그인 폼 (Bootstrap 5) |
| dashboard.html | /dashboard.html | 내부 대시보드 (사이드바 + 통계 카드) |

### 인증 흐름
```
로그인 폼 제출
  → POST /api/auth/login
  → 성공: JWT → localStorage 저장 → /dashboard.html 이동
  → 실패: 에러 메시지 표시

대시보드 접근
  → localStorage 토큰 확인 → 없으면 /login.html 이동
  → GET /api/auth/me 로 서버에서 토큰 유효성 검증
  → 만료/무효: localStorage 초기화 → /login.html 이동
```

---

## 완료된 작업 (D1 설정)

### D1 데이터베이스 설정 완료 (2026-03-01)
- **DB 이름**: `my-app`
- **database_id**: `31e4b01f-f863-4e29-8717-7f57a432e748`
- **리전**: APAC (KIX — 오사카)
- `wrangler.jsonc`에 바인딩 추가 완료
- `schema.sql` 로컬·프로덕션 마이그레이션 완료

**적용된 스키마**
```sql
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  created_at    TEXT DEFAULT (datetime('now'))
);
```

---

## 완료된 작업 (인증 구현)

### D1 연동 및 비밀번호 해싱 완료 (2026-03-01)
- `MOCK_USER` 제거, D1 실제 조회로 교체
- 비밀번호 해싱: Web Crypto API PBKDF2 (iterations: 100,000, SHA-256)
  - 저장 포맷: `base64(salt):base64(hash)`
  - 외부 패키지 없음, Workers 내장 `crypto.subtle` 사용
- `/api/seed` 엔드포인트 추가 (테스트용 유저 생성)
- API 전체 테스트 통과 (curl로 검증)

### 테스트 결과 (2026-03-01)
| 항목 | 결과 |
|---|---|
| 로그인 (정상) | ✅ JWT 발급 |
| 로그인 (잘못된 비밀번호) | ✅ 401 |
| 로그인 (없는 이메일) | ✅ 401 |
| /api/auth/me (유효 토큰) | ✅ 유저 정보 반환 |
| /api/auth/me (토큰 없음) | ✅ 401 |

---

## 남은 작업

## 완료된 작업 (배포)

### 프로덕션 배포 완료 (2026-03-01)
- **URL**: `https://my-app.kopserf.workers.dev`
- **JWT_SECRET**: Workers Secrets에 랜덤 32바이트 base64 시크릿 등록
- 프로덕션 D1 시드 완료 (admin@example.com / password123)
- `/api/seed` 엔드포인트 제거 후 재배포 (404 확인)
- 프로덕션 로그인 API 테스트 통과

### 배포 명령 순서
```bash
# 1. 시크릿 등록
echo "<랜덤값>" | wrangler secret put JWT_SECRET

# 2. 배포
wrangler deploy

# 3. 프로덕션 시드 (최초 1회)
curl -X POST https://my-app.kopserf.workers.dev/api/seed

# 4. seed 엔드포인트 제거 후 재배포
wrangler deploy
```
