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

사진은 간판 종류별 폴더에 번호를 붙여 넣습니다. 홈페이지는 **번호가 큰 사진부터** 보여줍니다.

| 폴더 | 홈페이지에서 보이는 곳 |
| --- | --- |
| `assets/images/channel/` | 시공 사례: 채널 간판 |
| `assets/images/acrylic/` | 시공 사례: 아크릴 간판 |
| `assets/images/flex/` | 시공 사례: 플렉스 간판 |
| `assets/images/blade/` | 시공 사례: 돌출 간판 |
| `assets/images/aframe/` | 시공 사례: 입간판 (사진을 넣으면 버튼이 생김) |
| `assets/images/film/` | 시공 사례: 유리 썬팅 (사진을 넣으면 버튼이 생김) |
| `assets/images/indoor/` | 시공 사례: 실내 사인물 |
| `assets/images/about/` | 사장님 작업 사진 (3초 자동 슬라이드) |

### 새 사진 추가하기

1. GitHub 저장소에서 넣을 폴더로 들어갑니다. 예: `assets/images/indoor`
2. 폴더 안 가장 큰 번호를 확인합니다. 예: `10.jpg`까지 있으면 새 사진은 `11.jpg`
3. 사진 파일 이름을 `11.jpg`로 바꾼 뒤 **Add file → Upload files**로 올리고 **Commit changes**를 누릅니다.
4. 1~2분 뒤 홈페이지에서 그 종류 슬라이드 맨 앞에 새 사진이 나옵니다.

- 파일 이름은 숫자와 `.jpg`만 씁니다. (`11.JPG`, `11.jpeg`, `사진11.jpg`는 인식하지 않습니다.)
- 번호는 1부터 빠짐없이 이어서 붙이는 것이 좋습니다. 중간에 6개 이상 비면 그 뒤 번호는 찾지 못합니다.
- 사진을 빼려면 그 파일을 지우면 됩니다.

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
