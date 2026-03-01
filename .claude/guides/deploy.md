# 배포 명령어

상세 수기 배포 절차: `./deploy-manual.md`

## 프로덕션 배포 전 체크리스트

- [ ] `.dev.vars`가 `.gitignore`에 포함되어 있는지 확인
- [ ] `wrangler.jsonc`에 JWT 시크릿 하드코딩 없는지 확인
- [ ] CORS 오리진을 Workers 도메인으로 제한했는지 확인
- [ ] Mock 유저(`MOCK_USER`) 코드가 D1 DB 조회로 교체되었는지 확인
- [ ] `schema.sql`을 프로덕션 D1에 적용했는지 확인

---

## D1 프로덕션 마이그레이션

```bash
cd my-app

# 프로덕션 D1에 스키마 적용
wrangler d1 execute my-app-db --file=./schema.sql

# 적용 확인
wrangler d1 execute my-app-db --command="SELECT name FROM sqlite_master WHERE type='table'"
```

---

## 시크릿 등록 (프로덕션)

```bash
cd my-app

# JWT 시크릿 등록 (입력창 뜸)
wrangler secret put JWT_SECRET

# D1은 바인딩이므로 secret 등록 불필요
```

---

## Cloudflare Workers 배포

```bash
cd my-app
wrangler deploy
# 배포 후 기본 URL: https://my-app.<account>.workers.dev
```

---

## Git 연동 자동 배포 (권장)

1. GitHub에 저장소 생성 후 push
2. Cloudflare Dashboard → Workers & Pages → "Create application"
3. "Connect to Git" → 저장소 선택
4. 이후 `main` 브랜치 push 시 자동 배포

---

## 배포 후 확인

```bash
# 배포 이력 확인
wrangler deployments list

# 실시간 로그 확인
wrangler tail

# 프로덕션 D1 데이터 확인
wrangler d1 execute my-app-db --command="SELECT COUNT(*) FROM users"
```

---

## 도메인 설정

배포 후 기본 도메인: `https://my-app.<account>.workers.dev`

커스텀 도메인 추가:
1. Cloudflare Dashboard → Workers & Pages → 프로젝트 → Settings → Domains & Routes
2. "Add Custom Domain" → 도메인 입력 → DNS 자동 설정
