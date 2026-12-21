/**
 * 간판히어로 홈페이지 견적 접수
 *
 * - 하루 30건까지는 견적을 메일로 보냅니다.
 * - 31번째 견적이 오면 "비정상적으로 많은 견적 요청" 알림 메일을 딱 한 번 보냅니다.
 * - 31번째부터는 메일을 보내지 않고, 구글 드라이브의 "간판히어로 견적 보관" 폴더에
 *   날짜 이름의 CSV 파일(예: 견적_2026-12-21.csv)로 저장합니다.
 * - 스팸 봇(숨은 칸), 너무 빨리 보낸 요청(3초 미만), 전화번호가 아닌 연락처,
 *   같은 번호로 1분 안에 다시 보낸 요청은 조용히 무시합니다.
 */
const TO_EMAIL = 'signhero@naver.com';
const DAILY_MAIL_LIMIT = 30;      // 하루에 메일로 받을 최대 견적 수
const MIN_FILL_MS = 3000;         // 페이지를 연 뒤 이보다 빨리 보낸 요청은 봇으로 봄
const SAME_TEL_SECONDS = 60;      // 같은 번호 재접수 막는 시간(초)
const FOLDER_NAME = '간판히어로 견적 보관';

function doPost(e) {
  const p = (e && e.parameter) || {};

  // 1) 스팸 봇: 사람에게는 안 보이는 칸이 채워져 있으면 무시
  if (p.website) return reply_({ ok: true });

  // 2) 너무 빨리 보낸 요청: 페이지를 열고 3초도 안 돼 보냈으면 무시
  const elapsed = Number(p.t || 0);
  if (!elapsed || elapsed < MIN_FILL_MS) return reply_({ ok: true });

  const name = clip_(p.name, 50);
  const shop = clip_(p.shop, 80);
  const tel = clip_(p.tel, 30);
  const message = clip_(p.message, 3000);
  const digits = tel.replace(/[^0-9]/g, '');

  // 3) 필수 항목과 전화번호 형식 (휴대폰 010-1234-5678, 일반전화 031-123-4567 등)
  if (!name || !/^(01[016789]\d{7,8}|0\d{8,10})$/.test(digits)) {
    return reply_({ ok: false, error: '성함과 연락처를 확인해 주세요.' });
  }

  // 4) 같은 번호로 1분 안에 다시 보낸 요청은 한 번만 처리
  const cache = CacheService.getScriptCache();
  if (cache.get('tel_' + digits)) return reply_({ ok: true });
  cache.put('tel_' + digits, '1', SAME_TEL_SECONDS);

  const now = new Date();
  const day = Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd');
  const time = Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
  const req = { time: time, name: name, shop: shop, tel: tel, message: message };

  // 오늘 몇 번째 견적인지 센다 (동시에 여러 건이 와도 숫자가 꼬이지 않게 잠금)
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let count;
  try {
    const props = PropertiesService.getScriptProperties();
    const key = 'count_' + day;
    count = Number(props.getProperty(key) || 0) + 1;
    props.setProperty(key, String(count));

    if (count > DAILY_MAIL_LIMIT || MailApp.getRemainingDailyQuota() < 2) {
      saveCsv_(day, req); // 31번째부터는 파일로만 저장
    }
  } finally {
    lock.releaseLock();
  }

  if (count <= DAILY_MAIL_LIMIT) {
    sendQuoteMail_(req);
  } else if (count === DAILY_MAIL_LIMIT + 1) {
    MailApp.sendEmail({
      to: TO_EMAIL,
      subject: '[간판히어로] 비정상적으로 많은 견적 요청으로 서버에 저장되었습니다',
      body: [
        '오늘(' + day + ') 견적 요청이 ' + DAILY_MAIL_LIMIT + '건을 넘었습니다.',
        '장난이나 스팸일 수 있어, 지금부터 오늘 들어오는 견적은 메일로 보내지 않고',
        '구글 드라이브 "' + FOLDER_NAME + '" 폴더의 견적_' + day + '.csv 파일에 저장합니다.',
        '',
        '내일 0시(한국 시간)부터는 다시 메일로 받습니다.',
      ].join('\n'),
      name: '간판히어로 홈페이지',
    });
  }
  return reply_({ ok: true });
}

function sendQuoteMail_(r) {
  MailApp.sendEmail({
    to: TO_EMAIL,
    subject: '[간판히어로 견적] ' + (r.shop ? r.shop + ' / ' : '') + r.name + ' / ' + r.tel,
    body: [
      '홈페이지로 새 견적 요청이 들어왔습니다.',
      '',
      '접수 시각: ' + r.time,
      '성함: ' + r.name,
      '가게 이름: ' + (r.shop || '-'),
      '연락처: ' + r.tel,
      '',
      '[상담 내용]',
      r.message || '(비어 있음)',
    ].join('\n'),
    name: '간판히어로 홈페이지',
  });
}

// 날짜 이름의 CSV 파일에 한 줄 추가 (엑셀에서 한글이 깨지지 않게 BOM 포함)
function saveCsv_(day, r) {
  const folder = getFolder_();
  const fileName = '견적_' + day + '.csv';
  const row = [r.time, r.name, r.shop, r.tel, r.message].map(csvCell_).join(',') + '\r\n';
  const files = folder.getFilesByName(fileName);
  if (files.hasNext()) {
    const f = files.next();
    f.setContent(f.getBlob().getDataAsString('UTF-8') + row);
  } else {
    folder.createFile(fileName, '\uFEFF' + '접수 시각,성함,가게 이름,연락처,상담 내용\r\n' + row, MimeType.CSV);
  }
}

function getFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('folderId');
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (err) { /* 폴더가 지워졌으면 새로 만든다 */ }
  }
  const folder = DriveApp.createFolder(FOLDER_NAME); // 만든 계정만 볼 수 있는 비공개 폴더
  props.setProperty('folderId', folder.getId());
  return folder;
}

// CSV 칸: 따옴표 처리, 엑셀 수식으로 실행되지 않게 = + - @ 로 시작하면 앞에 ' 를 붙임
function csvCell_(v) {
  let s = String(v || '');
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

// 배포 주소를 브라우저로 열었을 때 작동 여부만 알려줍니다. 견적 내용은 절대 보여주지 않습니다.
function doGet() {
  return reply_({ ok: true, message: '간판히어로 견적 접수가 작동 중입니다.' });
}

// 배포 전에 편집기에서 실행해 보면 시험 메일이 갑니다. (드라이브 권한도 이때 함께 허용)
function testSend() {
  sendQuoteMail_({ time: '시험', name: '테스트', shop: '테스트 가게', tel: '010-0000-0000', message: '시험 메일입니다.' });
  getFolder_();
}

function clip_(v, max) {
  return String(v || '').trim().slice(0, max);
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
