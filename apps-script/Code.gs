/**
 * 간판히어로 홈페이지 견적 접수
 * 홈페이지에서 견적 요청이 오면 이 구글 계정(Gmail)으로 아래 주소에 메일을 보냅니다.
 */
const TO_EMAIL = 'signhero@naver.com';

function doPost(e) {
  const p = (e && e.parameter) || {};

  // 스팸 봇이 채우는 숨은 칸이 채워져 있으면 조용히 무시합니다.
  if (p.website) return reply_({ ok: true });

  const name = clip_(p.name, 50);
  const shop = clip_(p.shop, 80);
  const tel = clip_(p.tel, 30);
  const message = clip_(p.message, 3000);
  if (!name || !tel) return reply_({ ok: false, error: '성함과 연락처가 필요합니다.' });

  // 같은 연락처로 1분 안에 여러 번 오면 한 번만 보냅니다.
  const cache = CacheService.getScriptCache();
  const key = 'tel_' + tel.replace(/[^0-9]/g, '');
  if (cache.get(key)) return reply_({ ok: true });
  cache.put(key, '1', 60);

  const when = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm');
  const subject = '[간판히어로 견적] ' + (shop ? shop + ' / ' : '') + name + ' / ' + tel;
  const body = [
    '홈페이지로 새 견적 요청이 들어왔습니다.',
    '',
    '접수 시각: ' + when,
    '성함: ' + name,
    '가게 이름: ' + (shop || '-'),
    '연락처: ' + tel,
    '',
    '[상담 내용]',
    message || '(비어 있음)',
  ].join('\n');

  MailApp.sendEmail({ to: TO_EMAIL, subject: subject, body: body, name: '간판히어로 홈페이지' });
  return reply_({ ok: true });
}

// 배포 주소를 브라우저로 열었을 때 작동 여부를 확인하는 용도입니다.
function doGet() {
  return reply_({ ok: true, message: '간판히어로 견적 접수가 작동 중입니다.' });
}

// 배포 전에 편집기에서 실행해 보면 signhero@naver.com으로 시험 메일이 갑니다.
function testSend() {
  doPost({ parameter: { name: '테스트', shop: '테스트 가게', tel: '010-0000-0000', message: '시험 메일입니다.' } });
}

function clip_(v, max) {
  return String(v || '').trim().slice(0, max);
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
