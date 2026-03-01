# 개발 명령어

## 로컬 개발 서버 실행

```bash
cd my-app
wrangler dev
# → http://127.0.0.1:8787 에서 실행
# D1은 로컬에서 자동으로 SQLite 파일(.wrangler/state/)로 동작
```

### 접속 URL
| 경로 | 설명 |
|------|------|
| http://127.0.0.1:8787/login.html | 로그인 페이지 |
| http://127.0.0.1:8787/dashboard.html | 대시보드 |
| http://127.0.0.1:8787/api/auth/login | 로그인 API |
| http://127.0.0.1:8787/api/auth/me | 유저 정보 API |

---

## D1 데이터베이스 설정

### 1. D1 DB 생성 (최초 1회)
```bash
cd my-app
wrangler d1 create my-app-db
# 출력 예시:
# [[d1_databases]]
# binding = "DB"
# database_name = "my-app-db"
# database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

### 2. wrangler.jsonc에 바인딩 추가
```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "my-app-db",
    "database_id": "<위에서 출력된 ID>"
  }
]
```

### 3. 스키마 마이그레이션

```bash
# 로컬 D1에 적용 (개발용)
wrangler d1 execute my-app-db --local --file=./schema.sql

# 프로덕션 D1에 적용
wrangler d1 execute my-app-db --file=./schema.sql
```

### 4. D1 데이터 확인
```bash
# 로컬 DB 쿼리
wrangler d1 execute my-app-db --local --command="SELECT * FROM users"

# 프로덕션 DB 쿼리
wrangler d1 execute my-app-db --command="SELECT * FROM users"
```

---

## 패키지 설치

```bash
# 현재 설치된 패키지 (D1은 별도 패키지 불필요)
npm install hono            # API 프레임워크
npm install jose            # JWT
```

---

## 환경변수 설정

```bash
# .dev.vars 파일 (로컬 개발용, D1은 바인딩이므로 여기 불필요)
JWT_SECRET=local-dev-secret-change-in-production
```

---

## API 테스트 (curl)

```bash
# 로그인
curl -X POST http://127.0.0.1:8787/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'

# 유저 정보 조회 (위에서 받은 token 사용)
curl http://127.0.0.1:8787/api/auth/me \
  -H "Authorization: Bearer <token>"

# 로그아웃
curl -X POST http://127.0.0.1:8787/api/auth/logout
```

---

## 타입 체크

```bash
cd my-app
npx tsc --noEmit
```

---

## Wrangler 유용한 명령어

```bash
# 로그인 상태 확인
wrangler whoami

# D1 DB 목록
wrangler d1 list

# 시크릿 목록 확인 (값은 표시 안 됨)
wrangler secret list
```
