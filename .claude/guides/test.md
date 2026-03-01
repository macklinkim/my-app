# 테스트 가이드

## 테스트 전 준비

```bash
cd my-app
wrangler dev   # http://127.0.0.1:8787 에서 실행
```

---

## Step 1: 테스트 유저 생성 (시드)

```bash
curl -X POST http://127.0.0.1:8787/api/seed
```

**성공 응답 (201 첫 실행)**
```json
{ "message": "시드 데이터 생성 완료", "email": "admin@example.com", "password": "password123" }
```

**중복 실행 시 (409)**
```json
{ "error": "이미 존재하는 이메일입니다." }
```

> `/api/seed`는 테스트용 엔드포인트. **프로덕션 배포 전 `src/index.ts`에서 제거할 것**

---

## Step 2: 로그인 API 테스트

### 정상 로그인
```bash
curl -X POST http://127.0.0.1:8787/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```
**기대 응답 (200)**
```json
{
  "token": "eyJhbG...",
  "user": { "id": 1, "email": "admin@example.com", "name": "관리자" }
}
```

### 잘못된 비밀번호
```bash
curl -X POST http://127.0.0.1:8787/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"wrong"}'
```
**기대 응답 (401)**
```json
{ "error": "이메일 또는 비밀번호가 올바르지 않습니다." }
```

### 존재하지 않는 이메일
```bash
curl -X POST http://127.0.0.1:8787/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nobody@example.com","password":"password123"}'
```
**기대 응답 (401)** — 이메일/비밀번호 오류를 구분하지 않음 (보안상)

---

## Step 3: JWT 인증 테스트

### TOKEN 변수에 저장 후 재사용
```bash
TOKEN=$(curl -s -X POST http://127.0.0.1:8787/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}' \
  | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
```

### 유효한 토큰으로 유저 정보 조회
```bash
curl http://127.0.0.1:8787/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```
**기대 응답 (200)**
```json
{ "user": { "id": "1", "email": "admin@example.com", "name": "관리자" } }
```

### 토큰 없이 요청
```bash
curl http://127.0.0.1:8787/api/auth/me
```
**기대 응답 (401)**
```json
{ "error": "Unauthorized" }
```

---

## Step 4: 브라우저 UI 테스트

1. `http://127.0.0.1:8787/login.html` 열기
2. `admin@example.com` / `password123` 입력 후 로그인
3. 대시보드로 자동 이동 확인
4. 브라우저 개발자 도구 → Application → LocalStorage 에서 `token` 확인
5. 로그아웃 버튼 클릭 → 로그인 페이지로 이동 확인
6. `/dashboard.html` 직접 접근 시 로그인 페이지로 리다이렉트 확인

---

## D1 데이터 직접 확인

```bash
# 로컬 DB 유저 목록
wrangler d1 execute my-app --local \
  --command="SELECT id, email, name, created_at FROM users"

# 프로덕션 DB 유저 목록
wrangler d1 execute my-app --remote \
  --command="SELECT id, email, name, created_at FROM users"

# 로컬 DB 초기화 (테스트 재시작 시)
wrangler d1 execute my-app --local \
  --command="DELETE FROM users"
```

---

## 테스트 결과 기록 (2026-03-01)

| 테스트 항목 | 결과 |
|---|---|
| POST /api/seed — 최초 생성 | ✅ 통과 |
| POST /api/seed — 중복 호출 | ✅ 409 반환 |
| POST /api/auth/login — 정상 | ✅ JWT 발급 확인 |
| POST /api/auth/login — 잘못된 비밀번호 | ✅ 401 반환 |
| POST /api/auth/login — 없는 이메일 | ✅ 401 반환 |
| GET /api/auth/me — 유효한 토큰 | ✅ 유저 정보 반환 |
| GET /api/auth/me — 토큰 없음 | ✅ 401 반환 |
| 브라우저 로그인 → 대시보드 이동 | 미확인 (수동 테스트 필요) |
| 로그아웃 → 로그인 페이지 이동 | 미확인 (수동 테스트 필요) |
