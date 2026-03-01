# GitHub 브랜치 생성 및 업로드 가이드

로컬 작업 내용을 새 브랜치로 올리고 PR(또는 병합 준비)까지 진행하는 수기 절차입니다.

---

## 0. 사전 확인

```bash
cd <repo-root>
git status
git remote -v
```

확인 항목:
- 작업 루트가 git 저장소인지 확인
- `origin`이 올바른 GitHub 저장소인지 확인

---

## 1. 최신 기준 브랜치 동기화

기준 브랜치를 `main`으로 가정:

```bash
git checkout main
git pull origin main
```

---

## 2. 작업 브랜치 생성

브랜치 이름 예시: `feat/split-common-js`

```bash
git checkout -b feat/split-common-js
```

---

## 3. 변경 파일 확인 및 커밋

```bash
git status
git add .
git commit -m "feat: common js 분리 및 문서 구조 정리"
```

권장:
- 커밋 메시지는 `feat|fix|docs|refactor` 접두어 사용
- 큰 변경은 커밋을 2~3개로 분리

---

## 4. 원격 브랜치로 업로드

```bash
git push -u origin feat/split-common-js
```

`-u`를 한 번 설정하면 이후에는 `git push`만으로 동일 브랜치 업로드 가능

---

## 5. Pull Request 생성

방법 1: GitHub 웹
1. 저장소 접속
2. `Compare & pull request` 클릭
3. base: `main`, compare: 작업 브랜치 확인
4. 제목/본문 작성 후 PR 생성

방법 2: GitHub CLI (`gh`) 사용 시

```bash
gh pr create --base main --head feat/split-common-js --fill
```

---

## 6. 자주 쓰는 보조 명령어

```bash
# 현재 브랜치 확인
git branch --show-current

# 원격 브랜치 목록 확인
git branch -r

# 마지막 커밋 확인
git log -1 --oneline
```

---

## 7. 문제 발생 시 점검

- `src refspec <branch> does not match any`
  - 커밋이 없는 상태일 수 있음 → 먼저 `git commit` 수행
- `failed to push some refs`
  - 원격과 이력 충돌 가능 → `git pull --rebase origin <branch>` 후 재푸시
- 원격 저장소 권한 오류
  - GitHub 권한/토큰/SSH 키 설정 재확인
