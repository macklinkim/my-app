# 프로젝트: Cloudflare Pages + Workers + D1 + Hono + Bootstrap

## AI 작업 규칙
- **컨텍스트(토큰)가 부족할 것 같으면 새 작업을 시작하지 말 것**
- 작업 도중 컨텍스트가 끊기면 작업이 중간에 멈춰 불완전한 상태가 됨
- 컨텍스트가 거의 찼다고 판단되면 현재 작업을 마무리하고 사용자에게 다음 대화에서 이어서 진행하자고 안내할 것

## 기술 스택
- **Frontend**: Cloudflare Pages (정적 파일 호스팅) + Bootstrap 5
- **Backend API**: Cloudflare Workers + Hono 프레임워크
- **DB**: Cloudflare D1 (SQLite 기반, Workers 네이티브 바인딩)
- **인증**: JWT (`jose` 라이브러리)
- **배포**: Cloudflare Workers (풀스택)

## .claude 폴더 구조 및 역할

```
.claude/
├── memories/               # 프로젝트 진행 기록, 결정 사항
│   ├── project-setup.md    # 셋업 이력, 구현 현황, 남은 작업
│   └── errors-and-fixes.md # 발생한 오류와 해결책 기록
├── rules/                  # AI가 반드시 지켜야 할 규칙
│   ├── basic.md            # ★ 기본 규칙 (컨텍스트 관리 등) — 최우선 준수
│   ├── coding-standards.md # TypeScript/Hono/HTML 코딩 컨벤션
│   └── security.md         # 보안 규칙 (시크릿 관리, SQL 인젝션 방지 등)
├── guides/                 # 작업/배포/테스트 가이드 문서
│   ├── dev.md              # 로컬 개발 절차 가이드
│   ├── deploy.md           # 배포 절차 가이드
│   ├── deploy-manual.md    # 수기 배포 매뉴얼
│   ├── github-branch-push.md # GitHub 브랜치/푸시 가이드
│   └── test.md             # 테스트 가이드 및 결과 기록
└── command/                # 실제 CLI 입력 커맨드 보관 폴더
```

### 각 폴더 용도
| 폴더 | 용도 | 언제 업데이트 |
|------|------|--------------|
| `memories/` | 무엇을 했고 왜 결정했는지 기록 | 작업 완료 후 |
| `rules/` | AI 행동 규칙 및 코딩 표준 | 새 규칙 결정 시 |
| `guides/` | 작업/배포/테스트 문서 가이드 | 절차 문서 추가/수정 시 |
| `command/` | 실제 CLI 입력 커맨드 보관 | 실행 커맨드 정리 시 |

> `rules/basic.md`는 최우선 규칙으로, 다른 모든 규칙보다 우선 적용됨

---

## 현재 구현 현황

### 완료된 작업
- [x] Hono + Cloudflare Workers 프로젝트 생성 (`npm create cloudflare@latest`)
- [x] JWT 인증 API (`jose` 사용): `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- [x] 로그인 페이지 (`public/login.html`) — Bootstrap 5
- [x] 대시보드 페이지 (`public/dashboard.html`) — 사이드바 + 통계 카드 + 활동 테이블
- [x] `.dev.vars` 로컬 환경변수 설정
- [x] D1 데이터베이스 생성 (`my-app`, `31e4b01f-f863-4e29-8717-7f57a432e748`)
- [x] `wrangler.jsonc`에 D1 바인딩 추가
- [x] `schema.sql` 작성 및 로컬·프로덕션 D1 마이그레이션 완료
- [x] D1 실제 조회로 교체 — `MOCK_USER` 제거
- [x] 비밀번호 해싱 구현 (Web Crypto API PBKDF2, 외부 패키지 없음)
- [x] API 전체 테스트 완료 (로그인·인증·에러 케이스)

- [x] 브라우저 UI 수동 테스트 완료 (로그인 → 대시보드 → 로그아웃)
- [x] 프로덕션 D1 시드 완료 및 `/api/seed` 엔드포인트 제거
- [x] Cloudflare Workers 프로덕션 배포 완료
- [x] HTML 인라인 JavaScript 분리 완료 (`public/common/js/login.js`, `public/common/js/dashboard.js`)

### 배포 정보
- **프로덕션 URL**: `https://my-app.kopserf.workers.dev`
- **Version ID**: `faeeccca-b0b1-4776-9602-580b696799f3`
- **JWT_SECRET**: Workers Secrets 등록 완료

### 남은 작업
- [ ] Git 저장소 생성 및 push (자동 배포 연동 선택사항)

### 프로젝트 파일 구조
```
my-app/
├── public/
│   ├── login.html       # 로그인 페이지
│   ├── dashboard.html   # 대시보드 (내부 첫 페이지)
│   ├── index.html       # 기본 페이지
│   └── common/
│       ├── style.css    # 공통 스타일
│       └── js/          # 공통 JavaScript
│           ├── login.js
│           └── dashboard.js
├── src/
│   └── index.ts         # Hono API (login, me, logout, seed)
├── schema.sql           # D1 테이블 정의 (로컬·프로덕션 적용 완료)
├── .dev.vars            # 로컬 환경변수 (gitignore!)
├── wrangler.jsonc       # Cloudflare 설정 (D1 바인딩 포함)
└── package.json
```

---

## 핵심 주의사항

### 1. Cloudflare D1 연결 방식
- D1은 Workers에 **네이티브 바인딩**으로 연결 — 외부 패키지 불필요
- `wrangler.jsonc`에 바인딩 설정:
  ```jsonc
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "my-app-db",
      "database_id": "<wrangler d1 create 후 발급된 ID>"
    }
  ]
  ```
- 코드에서 접근:
  ```ts
  const result = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first();
  ```
- **SQL 방언은 SQLite** — MySQL 문법과 차이 있음 (아래 참고)

### 2. D1 SQLite vs MySQL 주요 차이
| MySQL | D1 (SQLite) |
|-------|-------------|
| `INT AUTO_INCREMENT PRIMARY KEY` | `INTEGER PRIMARY KEY AUTOINCREMENT` |
| `VARCHAR(255)` | `TEXT` |
| `TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | `TEXT DEFAULT (datetime('now'))` |
| `NOW()` | `datetime('now')` |

### 3. Hono Bindings 타입 (D1 적용)
```ts
type Bindings = {
  JWT_SECRET: string;
  DB: D1Database;
};
const app = new Hono<{ Bindings: Bindings }>();
```

### 4. 환경변수 관리
- **절대 wrangler.jsonc에 시크릿을 하드코딩하지 말 것**
- 개발: `.dev.vars` 파일 사용 (`.gitignore`에 추가 필수)
- D1은 시크릿이 아닌 바인딩 — `wrangler.jsonc`에 `database_id`만 기록
- JWT 시크릿만 secret 관리: `wrangler secret put JWT_SECRET`

### 5. 인증 흐름
- 로그인 → JWT 발급 → `localStorage`에 저장
- 모든 보호 페이지에서 `localStorage.getItem('token')` 확인
- API 호출 시 `Authorization: Bearer <token>` 헤더 포함
- 토큰 만료/무효 시 `/login.html`로 리다이렉트

### 6. Bootstrap 사용
- CDN 방식: `https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/`
- Bootstrap Icons CDN도 함께 사용 중

---

## 사전 준비 체크리스트
- [x] Node.js 22 설치 완료
- [x] Wrangler CLI 설치 및 로그인 완료
- [x] Microsoft Visual C++ 재배포 패키지 설치 완료
- [x] D1 데이터베이스 생성 완료 (`my-app`)
- [ ] Git 설정 (배포용)

---

## Windows 개발 환경 주의사항

### workerd 런타임 크래시 (0xc0000005 Access Violation)
`wrangler dev` 실행 시 발생 가능한 오류:
```
Received structured exception #0xc0000005: access violation
[ERROR] The Workers runtime failed to start.
```

**해결 방법 (우선순위 순):**
1. **Microsoft Visual C++ 재배포 패키지 설치** (공식 원인)
   - `https://aka.ms/vs/17/release/vc_redist.x64.exe` (x64) 다운로드 후 설치
   - 설치 후 터미널 완전히 닫고 재실행
2. **WSL2 사용** (가장 안정적) — WSL2 터미널에서 `wrangler dev` 실행
3. **Windows Defender 제외 추가**: npm 폴더, 프로젝트 폴더
4. **wrangler 최신 버전** 확인: `npm install -g wrangler@latest`

---

## 알려진 제약사항
- Workers 무료 플랜: CPU 시간 10ms/요청 제한 (유료: 50ms)
- D1 무료 플랜: 읽기 25M 행/일, 쓰기 50K 행/일, 저장 5GB (데모 수준에서 충분)
- Workers에서 `fs`, `net`, `child_process` 등 Node.js 내장 모듈 사용 불가
- 파일 업로드는 R2 Storage 또는 외부 서비스 필요
