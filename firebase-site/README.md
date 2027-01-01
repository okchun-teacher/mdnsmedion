# 엠디앤컴퍼니 사이트 (Firebase)

- `public/index.html` 방문자 화면, `public/admin.html` 관리자 화면
- `firestore.rules` 보안 규칙, `firebase.json` 호스팅 설정
- Firebase 프로젝트: `mdncompany`

## 배포
이 폴더(`firebase-site`)에서 실행합니다.

```
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules,hosting --project mdncompany
```

## 정식 공개 전에 지울 검토용 설정
1. `public/index.html`에서 `검토용`이라고 적힌 세 곳(검색 제외, 위쪽 띠, 문의 폼 안내)과
   `public/privacy.html`의 두 곳(검색 제외, 위쪽 띠). 처리방침 시행일도 적습니다
2. `firebase.json`의 `"source": "**"` 안에 있는 `X-Robots-Tag`
   (`/admin`에 있는 `X-Robots-Tag`는 그대로 둡니다)
