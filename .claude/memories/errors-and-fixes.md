# 오류 기록 및 해결책

## 오류 목록

---

### [2026-03-01] workerd Access Violation

**오류 메시지**
```
*** Received structured exception #0xc0000005: access violation
X [ERROR] The Workers runtime failed to start.
```

**환경**: Windows 11, Node.js v22.18.0

**원인**: Microsoft Visual C++ 재배포 패키지 미설치

**해결**
- `https://aka.ms/vs/17/release/vc_redist.x64.exe` 다운로드 후 설치
- 설치 후 터미널 완전히 닫고 재실행
- `wrangler dev` 정상 실행 확인 (`Ready on http://127.0.0.1:8787`)

---

### [2026-03-01] Missing entry-point 오류

**오류 메시지**
```
X [ERROR] Missing entry-point to Worker script or to assets directory
```

**원인**: 프로젝트 루트(`my-app/`)가 아닌 상위 디렉토리에서 `wrangler dev` 실행

**해결**
```bash
cd my-app
wrangler dev
```

---

### [템플릿] 새 오류 발생 시 아래 형식으로 추가

**오류 메시지**
```
(오류 전체 텍스트)
```

**환경**: (OS, Node 버전, wrangler 버전 등)

**원인**: (분석된 원인)

**해결**: (해결 방법 단계별)
