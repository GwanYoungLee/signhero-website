# 간판히어로 홈페이지

서울·경기 간판 제작 설치 업체 **간판히어로** 홈페이지입니다.
파일 하나(`index.html`)로 된 정적 사이트라서 별도 서버나 빌드 없이 그대로 올리면 됩니다.

## 폴더 구성

```
index.html          홈페이지 전체 (HTML, CSS, JS가 한 파일에 들어 있음)
assets/logo.png     메인 로고
assets/images/      시공 사진, 사장님 사진을 넣을 폴더
apps-script/        견적 메일 발송용 구글 앱스 스크립트와 설정 방법
```

## 미리 보기

`index.html`을 더블클릭해서 브라우저로 열면 됩니다.

## 사진 넣는 방법

사진 자리는 회색 칸으로 되어 있고, `index.html`에서 `class="ph"`로 검색하면 찾을 수 있습니다.
사진 파일을 `assets/images/`에 넣고, 회색 칸 `<div class="ph" ...>시공 사진 1</div>`를 아래처럼 바꿉니다.

```html
<img src="assets/images/channel-1.jpg" alt="○○동 채널 간판 시공" style="width:100%;height:100%;object-fit:cover">
```

- 사장님 작업 사진 1칸
- 최근에 단 간판 3칸
- 견적 받기 옆 종류별 시공 사례 21칸 (7종류 × 3장)

## 인터넷에 올리기 (무료)

아래 중 하나를 쓰면 됩니다.

- **GitHub Pages**: 이 폴더를 GitHub 저장소에 올린 뒤, 저장소 Settings → Pages에서 `main` 브랜치를 선택
- **Netlify / Cloudflare Pages**: 사이트에 가입한 뒤 이 폴더를 끌어다 놓기

도메인(예: signhero.co.kr)을 따로 사서 연결할 수도 있습니다.

## 견적 요청 받기

견적 양식은 성함, 가게 이름, 연락처, 상담 내용을 받습니다.
보내기를 누르면 구글 앱스 스크립트를 거쳐 사장님 Gmail이 signhero@naver.com으로 견적 메일을 보냅니다.
설정 방법은 `apps-script/README.md`에 있습니다. 설정 전에는 "온라인 접수 준비 중" 안내와 전화번호가 나옵니다.

## 후기 업데이트

당근 후기는 `id="reviews"` 섹션에 직접 적혀 있습니다.
새 후기가 생기면 `<figure>` 한 덩어리를 복사해서 내용만 바꾸면 됩니다.
