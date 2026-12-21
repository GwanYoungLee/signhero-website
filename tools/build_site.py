# 홈페이지 다시 만들기: 저장소 맨 위 폴더에서  python3 tools/build_site.py
# tools/Main.dc.html(디자인) + tools/site_script.js(동작) -> index.html
import re,html
src=open('tools/Main.dc.html',encoding='utf-8').read()
helmet=src[src.index('<helmet>')+8:src.index('</helmet>')]
body=src[src.index('</helmet>')+9:src.index('</x-dc>')]
LOGO='assets/logo.png'
# 사진은 폴더에서 자동으로 불러오므로 슬라이드 안의 사진은 비운다
body,n=re.subn(r'(<div class="track" style="display:flex;height:100%;transform:\{\{ aboutX \}\}">)\n(?:<div style="flex:0 0 100%[^\n]*\n)+',r'\1\n',body); assert n==1
KALL=[('channel','채널 간판'),('acrylic','아크릴 간판'),('flex','플렉스 간판'),('blade','돌출 간판'),('aframe','입간판'),('film','유리 썬팅'),('indoor','실내 사인물')]
ga=body.index('<sc-if value="{{ isChannel }}"'); gb=body.index('</sc-if>',body.index('<sc-if value="{{ isIndoor }}"'))+len('</sc-if>')
body=body[:ga]+'\n'.join(f'<div class="kind-slides" data-kind="{k}" style="height:100%"{"" if k=="channel" else " hidden"}><div class="track" style="display:flex;height:100%;transform:translateX(0%)"></div></div>' for k,_ in KALL)+body[gb:]
for blob,path in [('dbadf5f19c2c9960f815c3fbeff9299a','channel/6'),('6db5d79d3d3f10946cd9d4129ad55ac6','acrylic/4'),('0e1e1b83afd8bd464ed39e7dc891f613','indoor/10')]:
    body=body.replace(f'src="/_blob/{blob}"',f'src="assets/images/{path}.jpg"')
body=body.replace('/_blob/21efaee34d6d84ea9a12880533ca6a67',LOGO).replace('/_blob/3b7006442f8377b767de4782c975ae10',LOGO)
assert '/_blob/' not in body, re.findall(r'/_blob/\w+',body)

def sub(pat,rep,count=1,flags=re.S,optional=False):
    global body
    new,n=re.subn(pat,rep,body,count=count,flags=flags)
    assert n>=1 or optional, pat
    body=new

nav=[('about','소개'),('process','진행 과정'),('reviews','후기'),('quote','시공 사례'),('area','출장 지역')]
sub(r'<sc-for list="\{\{ navItems \}\}".*?</sc-for>','\n'.join(f'<a class="nl" href="#{i}" data-spy="{i}">{l}</a>' for i,l in nav))
sub(r'<form onSubmit="\{\{ submit \}\}"','<form id="quote-form"')
sub(r'<sc-for list="\{\{ kinds \}\}".*?</sc-for>','\n'.join(f'<button type="button" class="pill" data-kind="{k}" aria-pressed="{"true" if k=="channel" else "false"}"{"" if k=="channel" else " hidden"}>{l}</button>' for k,l in KALL))
sub(r'<sc-if value="\{\{ hasError \}\}"[^>]*>\s*<p role="alert"',r'<p id="quote-error" hidden role="alert"')
sub(r'\{\{ errorText \}\}</p>\s*</sc-if>','</p>')
sub(r'<button type="submit"','<button type="submit" id="quote-submit"')
sub(r'\{\{ submitLabel \}\}','견적 요청 보내기')
sub(r'<sc-if value="\{\{ notSent \}\}"[^>]*>(.*?)</sc-if>',r'<div id="quote-form-wrap">\1</div>')
sub(r'<sc-if value="\{\{ sent \}\}"[^>]*>(.*?)</sc-if>',r'<div id="quote-done" hidden>\1</div>')
sub(r'\{\{ sentLine \}\}','<span id="sent-line"></span>')
sub(r'<button type="button" onClick="\{\{ reset \}\}"','<button type="button" id="quote-reset"')
sub(r'\{\{ kindLabel \}\}','<span id="kind-label">채널 간판</span>',optional=True)
sub(r'\{\{ counter \}\}','<span id="slide-counter">1 / 3</span>',optional=True)
sub(r'\{\{ slideNo \}\}','<span id="slide-no">1</span>')
sub(r'\{\{ slideTotal \}\}','<span id="slide-total">-</span>')
body=body.replace('transform:{{ trackX }}','transform:translateX(0%)')
sub(r'<sc-for list="\{\{ dots \}\}".*?</sc-for>',optional=True,rep='\n'.join(f'<button type="button" class="dot" data-i="{i}" aria-label="{i+1}번째 사진 보기" aria-current="{"true" if i==0 else "false"}"></button>' for i in range(3)))
sub(r'<button type="button" class="sbtn" onClick="\{\{ prev \}\}"','<button type="button" class="sbtn" id="slide-prev"')
sub(r'<button type="button" class="sbtn" onClick="\{\{ next \}\}"','<button type="button" class="sbtn" id="slide-next"')
body=re.sub(r' on(MouseEnter|MouseLeave|Focus|Blur)="\{\{ \w+ \}\}"','',body)
body=re.sub(r' onPointer(Down|Up)="\{\{ \w+ \}\}"','',body)
# about slider
body=body.replace('transform:{{ aboutX }}','transform:translateX(0%)')
sub(r'\{\{ aboutNo \}\}','<span id="about-no">1</span>')
sub(r'\{\{ aboutTotal \}\}','<span id="about-total">-</span>')
sub(r'<button type="button" class="sbtn" onClick="\{\{ aboutPrev \}\}"','<button type="button" class="sbtn" id="about-prev"')
sub(r'<button type="button" class="sbtn" onClick="\{\{ aboutNext \}\}"','<button type="button" class="sbtn" id="about-next"')
# picture slots -> placeholders that load assets/images/<name>.jpg when present
KMAP={'채널 간판':'channel','아크릴 간판':'acrylic','플렉스 간판':'flex','돌출 간판':'blade','입간판':'aframe','유리 썬팅':'film','실내 사인물':'indoor'}
def phname(label):
    m=re.match(r'사장님 작업 사진 (\d+)',label)
    if m: return 'about-'+m.group(1)
    m=re.match(r'시공 사진 (\d+)$',label)
    if m: return 'case-'+m.group(1)
    m=re.match(r'(.+) 시공 사진 (\d+)$',label)
    if m and m.group(1) in KMAP: return KMAP[m.group(1)]+'-'+m.group(2)
    raise ValueError(label)
names=[]
def phrep(m):
    n=phname(m.group(2)); names.append(n)
    return f'<div class="ph" data-src="assets/images/{n}.jpg" style="position:relative;{m.group(1)}">{m.group(2)}</div>'
body=re.sub(r'<div data-picture-slot style="([^"]*)">([^<]+)</div>',phrep,body)
print('slots',len(names))
# 브라우저 자동완성이 스팸 방지 칸을 채우지 않도록 의미 없는 이름으로 바꾼다
body=body.replace('<input name="website" tabindex="-1" autocomplete="off"','<input name="hp_k7" tabindex="-1" autocomplete="new-password"')
assert '{{' not in body and '<sc-' not in body, re.findall(r'.{40}\{\{.{40}',body)[:3]

css=helmet.replace('href="https://fonts.googleapis.com','href="https://fonts.googleapis.com')
extra='''<style>
.pill{font:inherit;font-size:15px;padding:10px 16px;min-height:44px;border-radius:6px;cursor:pointer;border:1px solid #3A4A66;background:transparent;color:#FFFFFF;font-weight:500}
.pill[aria-pressed="true"]{border-color:#FFFFFF;background:#FFFFFF;color:#13233F;font-weight:700}
.dot{width:10px;height:10px;border-radius:5px;border:0;padding:0;cursor:pointer;background:#3A4A66;transition:width .2s}
.dot[aria-current="true"]{width:28px;background:#FFFFFF}
.nl{color:#4A5568}
.spill{animation:none}
.spill.fade{animation:pillfade .9s ease 1.8s forwards}
@media (prefers-reduced-motion: reduce){.spill.fade{animation:none}}
.adot{width:8px;height:8px;border-radius:4px;border:0;padding:0;cursor:pointer;background:#C3C9D0;transition:width .2s}
.adot[aria-current="true"]{width:24px;background:#13233F}
.slide{flex:0 0 100%;height:100%;position:relative;overflow:hidden}
.kind-slides .slide{background:#1C2F52}
#about .slide{background:#DDE1E6}
.slide img{display:block;width:100%;height:100%;opacity:0;transition:opacity .3s}
.slide img.on{opacity:1}
.slide .bg{position:absolute;inset:0;object-fit:cover;filter:blur(22px) brightness(.65);transform:scale(1.15)}
.slide .fg{position:relative;object-fit:contain}
#about .slide .fg{object-fit:cover}
.pill[hidden]{display:none}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit}
.nl[aria-current="location"]{color:#13233F;font-weight:600;border-bottom-color:#C62A35}
</style>'''
# 검색 엔진용 업체 정보. 구글 규정상 당근 후기 별점은 넣지 않는다(다른 사이트 후기 옮겨 적기 금지).
# 영업 지역이 늘면 AREAS에 추가한다.
import json
AREAS=['서울특별시','경기도 고양시','경기도 파주시','경기도 광명시']
LD=json.dumps({
 '@context':'https://schema.org','@type':'LocalBusiness','@id':'https://signhero.co.kr/#business',
 'name':'간판히어로','url':'https://signhero.co.kr/','telephone':'+82-10-3886-0990','email':'signhero@naver.com',
 'description':'간판 실측, 디자인, 제작, 시공, 사후 관리를 대표가 직접 하는 간판 업체',
 'logo':'https://signhero.co.kr/assets/logo.png','image':'https://signhero.co.kr/assets/images/channel/6.jpg',
 'founder':{'@type':'Person','name':'박현우','jobTitle':'옥외광고사'},
 'address':{'@type':'PostalAddress','addressCountry':'KR','addressRegion':'경기도','addressLocality':'고양시 일산동구'},
 'areaServed':[{'@type':'AdministrativeArea','name':a} for a in AREAS],
 'sameAs':['https://www.youtube.com/channel/UCaWlb8SKNYlGlhd9FUQsAcQ','https://instagram.com/sign_hero_','https://www.daangn.com/kr/local-profile/%EA%B0%84%ED%8C%90%ED%9E%88%EC%96%B4%EB%A1%9C-wrpeonzy1jg2/'],
},ensure_ascii=False)
js=open('tools/site_script.js',encoding='utf-8').read()
page=f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>간판히어로 | 일산·고양·서울 간판 제작, 무료 간판 견적</title>
<meta name="description" content="일산·고양 간판 제작, 무료 간판 견적. 경력 12년차 국가공인 옥외광고사가 실측부터 디자인, 제작, 시공, 사후 관리까지 직접 합니다. 서울 전 지역, 경기도 출장 설치.">
<meta property="og:title" content="간판히어로 | 일산·고양·서울 간판 제작, 무료 간판 견적">
<meta property="og:description" content="제대로, 제 값 하는 간판을 만들어 답니다. 1년 이내 A/S 0건.">
<meta property="og:image" content="https://signhero.co.kr/assets/logo.png">
<meta property="og:url" content="https://signhero.co.kr/">
<meta property="og:type" content="website">
<link rel="canonical" href="https://signhero.co.kr/">
<meta name="naver-site-verification" content="92b7719eb07cff09bcd914a235639e6a68eee636">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-PJB4HYRDQR"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-PJB4HYRDQR');</script>
<meta name="google-site-verification" content="mZ5IyQ5RM0ry7IuOvPlmMzkcKR9h2STs3NPbPWPmYjk">
<script type="application/ld+json">{LD}</script>
<link rel="icon" href="assets/logo.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
{css.strip()}
{extra}
</head>
<body>
{body.strip()}
<script>
{js}
</script>
</body>
</html>
'''
open('index.html','w',encoding='utf-8').write(page)
print(len(page))
