# ἀταραξίa · Life with Ataraxia

Node.js 24 환경에서 `npm ci`로 의존성을 설치한다. `npm run dev`로 개발 서버를 연다.
`npm run build`로 정적 사이트를 생성하고 `npm run verify`로 산출물과 로컬 프리뷰를 확인한다.

## 새 글 추가

1. `src/content/posts/`에 기존 글을 참고해 새 `.md` 파일을 만든다.
2. 머리말에 `title`, `date`, 고유한 `route`(예 `/ataraxia/new-post/`)를 적는다. 카테고리와 태그는 `src/wordpress.json`의 ID를 사용한다.
3. 본문을 작성한다. 이미지는 `public/uploads/`에 넣고 `/uploads/…`로 참조한 뒤 빌드한다.

## 워드프레스 재가져오기

`npm run import -- "C:/Users/jjuny/wp_backup_ataraxia"`는 REST API JSON과 이미지 백업을 읽는다. 재실행하면 `wp-<ID>.md`를 갱신하므로 이관 글의 수동 수정은 따로 보관한다. 미디어 변형 대체 기록은 `src/wordpress.json`에서 확인할 수 있다.

## GitHub Pages

저장소 Settings → Pages에서 Source를 GitHub Actions로 지정한다. `main`에 변경이 올라오면 워크플로가 빌드·검증한 `dist/`를 배포한다.
