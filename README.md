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

코드는 고칠 필요 없습니다. `assets/images/` 폴더에 아래 이름의 **jpg** 파일을 올리면 해당 자리에 자동으로 들어갑니다.
파일이 없는 자리는 회색 칸으로 남습니다.

| 자리 | 파일 이름 |
| --- | --- |
| 사장님 작업 사진 (슬라이드 4장) | `about-1.jpg` ~ `about-4.jpg` |
| 최근에 단 간판 (3장) | `case-1.jpg` ~ `case-3.jpg` |
| 채널 간판 시공 사례 | `channel-1.jpg` ~ `channel-3.jpg` |
| 아크릴 간판 | `acrylic-1.jpg` ~ `acrylic-3.jpg` |
| 플렉스 간판 | `flex-1.jpg` ~ `flex-3.jpg` |
| 돌출 간판 | `blade-1.jpg` ~ `blade-3.jpg` |
| 입간판 | `aframe-1.jpg` ~ `aframe-3.jpg` |
| 유리 썬팅 | `film-1.jpg` ~ `film-3.jpg` |
| 실내 사인물 | `indoor-1.jpg` ~ `indoor-3.jpg` |

GitHub 저장소에서 `assets/images` 폴더로 들어가 **Add file → Upload files**로 올리면 됩니다.

### 사진이 많아도 느려지지 않게

- 사진은 화면에 보이기 직전에만 불러옵니다. 첫 화면에서는 사진을 하나도 받지 않고,
  슬라이드도 지금 보이는 사진과 바로 다음 사진만 미리 받습니다.
- 올리기 전에 사진 크기를 줄여 주세요. 휴대폰 원본(3~8MB)을 그대로 올리면 느려집니다.
  **가로 1600px, 장당 300KB 안팎**이면 충분합니다. https://squoosh.app 에서 무료로 줄일 수 있습니다.

## 인터넷에 올리기 (무료)

아래 중 하나를 쓰면 됩니다.

- **GitHub Pages**: 이 폴더를 GitHub 저장소에 올린 뒤, 저장소 Settings → Pages에서 `main` 브랜치를 선택
- **Netlify / Cloudflare Pages**: 사이트에 가입한 뒤 이 폴더를 끌어다 놓기

도메인(예: signhero.co.kr)을 따로 사서 연결할 수도 있습니다.

## 견적 요청 받기

견적 양식은 성함, 가게 이름, 연락처, 상담 내용을 받습니다.
보내기를 누르면 구글 앱스 스크립트를 거쳐 사장님 Gmail이 signhero@naver.com으로 견적 메일을 보냅니다.
설정 방법은 `apps-script/README.md`에 있습니다.

> **지금 연결된 접수 주소는 테스트용입니다.** 정식 주소로 바꿀 때는 `index.html`에서 `var SCRIPT_URL =` 줄을 찾아 따옴표 안 주소만 바꾸면 됩니다.

## 후기 업데이트

당근 후기는 `id="reviews"` 섹션에 직접 적혀 있습니다.
새 후기가 생기면 `<figure>` 한 덩어리를 복사해서 내용만 바꾸면 됩니다.
