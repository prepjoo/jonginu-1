/* 창업자처럼 말하기 · 초급 (jonginu-1)
   책에서 읽고 쓰고, 여기서는 30초로 말하고 도장을 받는다.
   서버 없는 정적 앱. 원고는 data.js(tools/build.py 가 만듦), 기록은 localStorage 'jonginu-1-v1'. */
(function () {
'use strict';
var D = window.J1DATA, app = document.getElementById('app'), KEY = 'jonginu-1-v1';
var h = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

var FORMS = {
  prep: { ko: '프렙', ask: '“왜 그렇게 생각해?”', mate: '저팔계', icon: 'palgye', scale: '사실과 생각 저울',
    cells: ['결론', '근거', '증명', '다시 결론'], full: ['결론(주장)', '근거', '증명(사례)', '결론(다시 주장)'], starts: ['나는 …', '왜냐하면 …', '예를 들면 …', '그래서 …'],
    asks: ['그래서 무엇을 주장하나요?', '왜 그런가요?', '정말 그런가요? 보여 줘요.', '그래서 결국 무엇을 주장하나요?'],
    chk: ['내 증명 칸에는', '누가 확인해도 같은 사실이 있어요', '아직 생각뿐이에요', '괜찮네. 셀 수 있는 것, 눈으로 본 것 하나를 찾아 다음에 넣어 보시게.'] },
  aha: { ko: '아하', ask: '“그래서 나는 뭘 하면 돼?”', mate: '손오공', icon: 'ogong', scale: '이해와 행동 저울',
    cells: ['행동 제안', '이유', '방법', '행동 요청'], full: ['결론(행동 제안)', '이유', '방법', '결론(행동 요청)'], starts: ['~해 주세요', '왜냐하면 …', '이렇게 하면 …', '그러니 언제 …'],
    asks: ['나에게 무엇을 하라는 건가요?', '왜 해야 하나요?', '어떻게 하면 되나요?', '언제, 무엇부터 해 달라는 건가요?'],
    chk: ['내 마지막 칸에는', '언제, 무엇을 할지 있어요', '아직 없어요', '괜찮네. “언제”와 “무엇부터”를 넣어 다음에 다시 말해 보시게.'] },
  crib: { ko: '크립', ask: '“그게 왜 문제야?”', mate: '사오정', icon: 'ojeong', scale: '손실과 이익 저울',
    cells: ['문제 상황', '손실', '아이디어', '이익'], full: ['문제 상황', '손실 근거', '결론(아이디어)', '이익 근거'], starts: ['지금 …', '그대로 두면 …', '그래서 …', '그러면 …'],
    asks: ['지금 무엇이 불편한가요?', '그대로 두면 누가 무엇을 잃나요?', '그래서 무엇을 하자는 건가요?', '그렇게 하면 누가 무엇을 얻나요?'],
    chk: ['내 손실 칸에는', '듣는 사람이 잃는 것이 있어요', '아직 없어요', '괜찮네. 듣는 사람이 무엇을 잃는지, 사실 그대로 하나만 찾아보시게.'] }
};
var FKEYS = ['prep', 'aha', 'crib'];
var REACT = ['고개를 끄덕였어요', '질문을 받았어요', '잘 모르겠대요', '아직 말 안 했어요'];
var CHANGED = ['까닭을 말했어요', '사실을 넣었어요', '더 짧게 말했어요', '아직 모르겠어요'];
var OTHER = '맞는 문장이지만 이 칸의 질문에 답하지 않아요.';

/* ---------- 기록 ---------- */
var S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S.rooms = S.rooms || {}; S.practice = S.practice || {}; S.growth = S.growth || {};
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function rs(id) { return S.rooms[id] = S.rooms[id] || {}; }
function isDone(id) { return !!(S.rooms[id] && S.rooms[id].done); }
function stamps() { return D.order.filter(isDone).length; }
function nextRoom() { for (var i = 0; i < D.order.length; i++) if (!isDone(D.order[i])) return D.rooms[D.order[i]]; return null; }
function formRooms(f) { return D.order.map(function (id) { return D.rooms[id]; }).filter(function (r) { return r.form === f; }); }
function formOpen(f) { return formRooms(f).every(function (r) { return isDone(r.id); }); }
function libRooms(f) { return D.library.map(function (id) { return D.rooms[id]; }).filter(function (r) { return r.form === f; }); }
function libDone() { return D.library.filter(isDone).length; }
function isOpen(r) { return !!r.page || formOpen(r.form); }
function nextLib(r) { var l = libRooms(r.form); for (var i = 0; i < l.length; i++) if (!isDone(l[i].id) && l[i].id !== r.id) return l[i]; return null; }
function warmOf(r) { var i = formRooms(r.form).indexOf(r); return D.practice[r.form][i % D.practice[r.form].length]; }
function findPractice(pid) { for (var f in D.practice) for (var i = 0; i < D.practice[f].length; i++) if (D.practice[f][i].id === pid) return { form: f, q: D.practice[f][i] }; return null; }

/* ---------- 조각 ---------- */
function monk(t, lg) { return '<div class="say' + (lg ? ' lg' : '') + '"><img src="/img/samjang_icon.png" alt="삼장법사"><div>' + t + '</div></div>'; }
function mate(f, t) { return '<div class="say"><img src="/img/' + FORMS[f].icon + '_icon.png" alt="' + FORMS[f].mate + '"><div>' + t + '</div></div>'; }
function bar(n, total) { var s = ''; for (var i = 0; i < total; i++) s += '<span' + (i < n ? ' class="on"' : '') + '></span>'; return '<div class="bar" aria-hidden="true">' + s + '</div>'; }
function top(back, backLabel, right) { return '<div class="top">' + (back ? '<a href="' + back + '">← ' + backLabel + '</a>' : '<span></span>') + '<span>' + right + '</span></div>'; }
function tabs(cur) { return '<nav class="tabs" aria-label="아래 메뉴">' + [['home', '도장판'], ['factory', '논리공장'], ['adult', '어른']].map(function (t) { return '<a href="#/' + t[0] + '"' + (t[0] === cur ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('') + '</nav>'; }
function scr(html, cls) { return '<main class="scr ' + (cls || '') + '">' + html + '</main>'; }
function steps(st) { return st.path === 'app' ? { n: 5, find: 2, speak: 3, card: 4, stamp: 5 } : { n: 4, warm: 1, speak: 2, card: 3, stamp: 4 }; }
var LOCK = '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#595959" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>';

/* ---------- 블록 조립 (한 칸씩) ---------- */
var G = { key: '', cell: 0, bad: -1 };
function game(key, form, items) {
  if (G.key !== key) G = { key: key, cell: 0, bad: -1 };
  var f = FORMS[form], by = {}; items.forEach(function (b) { by[b.cell] = b; });
  var done = G.cell >= 4, c = Math.min(G.cell, 3), it = by[c], opts = [{ t: it.right, why: '' }];
  if (it.trap) opts.push({ t: it.trap, why: it.why });
  opts.push({ t: by[[1, 2, 1, 2][c]].right, why: OTHER });
  var seed = c; for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) % 997;
  for (var k = seed % opts.length; k > 0; k--) opts.push(opts.shift());
  var cells = '<div class="cells4">' + f.cells.map(function (n, i) { return '<div class="' + (i < G.cell ? 'ok' : i === G.cell ? 'now' : '') + '">' + n + '<br>' + (i < G.cell ? 'OK' : i === G.cell ? '지금' : '·') + '</div>'; }).join('') + '</div>';
  var play = done ? '' : '<h1 tabindex="-1">' + ['첫', '둘째', '셋째', '넷째'][c] + ' 칸. ' + f.asks[c] + '</h1>' +
    opts.map(function (o, i) { return '<button type="button" class="opt' + (G.bad === i ? ' bad' : '') + '" data-act="blk" data-ok="' + (o.why ? '' : '1') + '" data-i="' + i + '">' + h(o.t) + '</button>'; }).join('') +
    (G.bad >= 0 ? '<div class="bug" role="status">버그 발견! ' + h(opts[G.bad].why) + '</div>' : '');
  return { html: cells + play, done: done, said: [0, 1, 2, 3].map(function (i) { return by[i].right; }).join(' ') };
}

/* ---------- 처음 한 번: 어른께 ---------- */
function adultStart(again) {
  var pts = [['한 번에 5분, 일주일에 창업자 한 명', '읽고 쓰는 일은 책에서 합니다. 여기서는 30초 말하기와 도장만 합니다.'],
    ['30초만 들어 주세요', '아이의 말을 듣는 한 사람이 필요합니다. 칭찬보다 “왜?”, “그래서?”를 물어 주세요.'],
    ['기록은 이 휴대폰에만 남습니다', '가입도 서버도 없습니다. QR은 늘 같은 카메라 앱으로 찍어 주세요. 다른 앱으로 찍으면 도장판이 비어 보입니다.'],
    ['이 앱에는 인공지능이 없습니다', '책의 ‘아이디어 고르기’에서 인공지능에게 물을 때는 곁에서 함께 해 주세요.']];
  return scr('<div class="top"><span>부모·선생님께 · 처음 한 번만</span><span></span></div>' +
    '<h1 tabindex="-1">아이에게 넘겨주기 전에<br>네 가지만 읽어 주세요</h1>' +
    pts.map(function (p, i) { return '<div class="pt"><i aria-hidden="true">' + (i + 1) + '</i><div><b>' + p[0] + '</b><span>' + p[1] + '</span></div></div>'; }).join('') +
    '<div class="grow"></div>' + (again ? '<a class="btn navy" href="#/adult">어른 화면으로</a>' : '<button type="button" class="btn navy" data-act="adultok">아이에게 넘겨주기 →</button>'), 'adult');
}

/* ---------- 방 ---------- */
function arrive(r) {
  if (!r.page) return arriveLib(r);
  var f = FORMS[r.form], st = rs(r.id), head = '<div class="top"><a href="#/home">도장판</a><span>책 ' + r.page + '~' + (r.page + 9) + '쪽</span></div>' +
    monk(st.done ? '또 왔구먼. 한 번 더 말해 보겠는가?' : '어서 오시게. 책에서 오는 길이구먼.', true) +
    '<div><div class="kick ' + r.form + '">' + f.ko + ' · ' + f.ask + '</div><h1 class="big" tabindex="-1">' + h(r.short) + '의 방</h1><p class="sub">' + h(r.title) + '</p></div>';
  if (st.done) return scr(head + '<p class="sub">이 방의 도장은 이미 받았어요.</p><a class="big2" href="#/room/' + r.id + '/speak"><b>다시 말해 볼래요</b><span>30초 말하기부터</span></a><a class="big2 ghost" href="#/home"><b>도장판으로</b><span>다음 방을 찾아요</span></a><div class="grow"></div>');
  return scr(head + '<h2 style="font-size:20px;margin-top:8px">책에서 어디까지 했어요?</h2>' +
    '<a class="big2" href="#/room/' + r.id + '/warm"><b>다 했어요</b><span>말하고 도장 받기 · 5분쯤</span></a>' +
    '<a class="big2 ghost" href="#/room/' + r.id + '/read/0"><b>아직이에요</b><span>여기서 같이 읽기 · 15분쯤</span></a><div class="grow"></div>');
}
function arriveLib(r) {
  var f = FORMS[r.form], st = rs(r.id), book = formRooms(r.form);
  var head = '<div class="top"><a href="#/more/' + r.form + '">' + f.ko + ' 창업자들</a><span>책 밖의 방</span></div>' +
    '<div><div class="kick ' + r.form + '">' + f.ko + ' · ' + f.ask + '</div><h1 class="big" tabindex="-1">' + h(r.short) + '의 방</h1><p class="sub">' + h(r.title) + '</p><p class="note">' + h(r.company) + ' · ' + h(r.year) + '년</p></div>';
  if (!isOpen(r)) return scr(head + '<div class="lock">' + LOCK + '<div><b>아직 잠겨 있어요</b><span>책에서 ' + book.map(function (b) { return h(b.short); }).join('과 ') + '의 방을 먼저 마치면 열려요.</span></div></div><div class="grow"></div><a class="btn" href="#/home">도장판으로</a>');
  if (st.done) return scr(monk('또 왔구먼. 한 번 더 말해 보겠는가?', true) + head + '<p class="sub">이 방의 도장은 이미 받았어요.</p><a class="big2" href="#/room/' + r.id + '/speak"><b>다시 말해 볼래요</b><span>30초 말하기부터</span></a><a class="big2 ghost" href="#/room/' + r.id + '/read/0"><b>이야기 다시 읽기</b><span>처음 장면부터</span></a><div class="grow"></div>');
  return scr(head.replace('<div><div class="kick', monk('책에는 없는 창업자일세. 여기서 같이 읽어 보세.', true) + '<div><div class="kick') +
    '<div class="box">이야기 ' + r.story.length + '장면을 읽고, 네 칸을 찾고, 30초로 말해요. 10분쯤 걸려요.</div><div class="grow"></div>' +
    '<a class="btn" href="#/room/' + r.id + '/read/0">같이 읽기 시작 →</a>');
}
function read(r, n) {
  var st = rs(r.id), N = r.story.length, base = '#/room/' + r.id;
  if (st.path !== 'app') { st.path = 'app'; save(); }
  var noPre = !(r.pre && r.pre.options && r.pre.options.length);
  if (n <= 0 && noPre) n = 1;
  if (n <= 0) {
    var opts = r.pre.options.map(function (o, i) { return '<button type="button" class="opt pick' + (st.pre === i ? ' on' : '') + '" data-act="pre" data-i="' + i + '" aria-pressed="' + (st.pre === i) + '">' + h(o) + '</button>'; }).join('');
    return scr(top(base, '처음', h(r.short) + '의 방 · 같이 읽기') + '<div class="kick">읽기 전에 · 정답은 없어요</div><h1 tabindex="-1">' + h(r.pre.q) + '</h1>' + opts +
      (st.pre != null ? monk('그렇게 골랐구먼. 까닭은 곁에 있는 사람에게 말로 해 보시게. “왜냐하면…”') : '') +
      '<div class="grow"></div>' + (st.pre != null ? '<a class="btn" href="' + base + '/read/1">이야기 읽기 →</a>' : '<button class="btn" disabled>하나를 골라요</button>'));
  }
  n = Math.min(n, N); var s = r.story[n - 1];
  return scr(top(n === 1 && noPre ? base : base + '/read/' + (n - 1), n === 1 && noPre ? '처음' : '앞으로', h(r.short) + '의 방 · 같이 읽기') + bar(n, N) +
    '<div class="kick">장면 ' + n + ' / ' + N + '</div><h1 tabindex="-1">' + h(s.title) + '</h1><p class="read">' + s.text + '</p><div class="grow"></div>' +
    '<a class="btn" href="' + (n < N ? base + '/read/' + (n + 1) : base + '/find') + '">' + (n < N ? '다음 장면 →' : '다 읽었어요. 네 칸 찾기 →') + '</a>');
}
function find(r) {
  var f = FORMS[r.form], st = rs(r.id), sp = steps(st), g = game('room-' + r.id, r.form, r.blocks), base = '#/room/' + r.id;
  var head = top(base + '/read/' + r.story.length, '이야기', sp.n + '걸음 가운데 ' + sp.find + ' · 네 칸 찾기') + bar(sp.find, sp.n);
  if (!g.done) return scr(head + '<div class="box"><span class="kick ' + r.form + '">' + f.ko + ' · ' + f.ask + '</span>' + h(r.short) + '의 말을 네 칸으로 나눠요. 이야기에 없는 함정 블록이 섞여 있어요.</div>' + g.html + '<div class="grow"></div>');
  return scr(head + '<h1 tabindex="-1">버그가 없어요. 삼장법사의 네 칸과 견주어요</h1>' +
    '<div class="four">' + r.cells.map(function (c, i) { return '<div><b>' + f.full[i] + '</b>' + c + '</div>'; }).join('') + '</div>' +
    '<p class="note"><u>밑줄</u>은 삼장법사가 교육용으로 고친 곳이에요. 창업자가 실제로 한 말이 아니에요. ' + h(r.fixed) + '</p>' +
    '<p class="note">이야기 출처: ' + r.src.map(function (s) { return '<a href="' + h(s[1]) + '" target="_blank" rel="noopener">' + h(s[0]) + '</a>'; }).join(' · ') + '</p>' +
    '<div class="grow"></div><a class="btn" href="' + base + '/speak">이제 내 말을 할 차례 →</a>');
}
function warm(r) {
  var f = FORMS[r.form], st = rs(r.id), q = warmOf(r), base = '#/room/' + r.id;
  if (st.path !== 'book') { st.path = 'book'; save(); }
  var g = game('warm-' + q.id, r.form, q.blocks), head = top(base, '처음', '4걸음 가운데 1 · 몸풀기') + bar(1, 4) +
    '<div class="box"><span class="kick ' + r.form + '">논리공장 · 워드댄싱 · ' + f.ko + '</span><b>' + h(q.sit) + '.</b> ' + h(q.desc) + '</div>';
  if (!g.done) return scr(head + g.html + '<div class="grow"></div><a class="link" href="' + base + '/speak">몸풀기 건너뛰기</a>');
  if (!S.practice[q.id]) { S.practice[q.id] = 1; save(); }
  return scr(head + '<h1 tabindex="-1">버그가 없어요. 소리 내어 읽어 봐요</h1><div class="said">' + h(g.said) + '</div>' +
    mate(r.form, '이제 네 말을 할 차례야. 책 ' + (r.page + 8) + '쪽을 펴 줘!') + '<div class="grow"></div><a class="btn" href="' + base + '/speak">30초 말하러 가기 →</a>');
}

/* ---------- 말하기 ---------- */
var SP = { id: '', phase: 0, left: 30, rec: false, audio: '', msg: '' }, tick, REC = null;
function stopAll() { clearInterval(tick); if (REC && REC.state === 'recording') { try { REC.stop(); } catch (e) {} } }
function speak(r) {
  var f = FORMS[r.form], st = rs(r.id), sp = steps(st), base = '#/room/' + r.id;
  if (SP.id !== r.id) { stopAll(); SP = { id: r.id, phase: 0, left: 30, rec: false, audio: '', msg: '' }; }
  var p = SP.phase, back = st.path === 'app' ? base + '/find' : base + '/warm';
  var titles = ['첫 번째는 천천히 말해요', '두 번째는 30초 안에 말해요', '말하는 중이에요', '두 번 다 말했어요!'];
  var subs = [r.page ? '책 ' + (r.page + 8) + '쪽에 쓴 네 칸을 펴요. 들어 줄 사람 한 명을 불러요.' : '내 아이디어 하나를 정하고, 아래 네 칸 차례로 말해요. 들어 줄 사람 한 명을 불러요.', '같은 말을 더 짧고 또렷하게. 준비되면 시작을 눌러요.', '네 칸을 차례로. 다 말했으면 아래 단추를 눌러요.', '잘했어요. 이제 들어 준 사람과 이야기해요.'];
  var head = top(back, '앞으로', sp.n + '걸음 가운데 ' + sp.speak + ' · 말하기') + bar(sp.speak, sp.n) + '<h1 tabindex="-1">' + titles[p] + '</h1><p class="sub">' + subs[p] + '</p>';
  if (p < 3) {
    return scr(head + '<div class="cue">' + f.starts.map(function (s, i) { return '<div><i>' + (i + 1) + '</i> ' + s + '</div>'; }).join('') + '</div>' +
      '<div class="clock' + (p === 2 ? ' run' : '') + '" role="timer"><b id="clk">' + (p === 0 ? '1' : SP.left) + '</b><span>' + (p === 0 ? '번째 말하기' : '초 남았어요') + '</span></div>' +
      (p === 1 ? '<button type="button" class="link" data-act="rec" aria-pressed="' + SP.rec + '">' + (SP.rec ? '녹음도 해요 (켜짐) · 끄려면 눌러요' : '내 목소리를 녹음해서 들어 볼래요') + '</button>' : '') +
      (SP.msg ? '<p class="note center" role="status">' + SP.msg + '</p>' : '') +
      '<div class="grow"></div><button type="button" class="btn" data-act="say">' + ['다 말했어요', '30초 시작', '다 말했어요'][p] + '</button>');
  }
  var c = f.chk;
  return scr(head + (SP.audio ? '<audio controls src="' + SP.audio + '"></audio><p class="note">녹음은 어디에도 보내지 않아요. 이 화면을 떠나면 사라져요.</p>' : '') +
    '<div class="box"><span class="kick">들은 사람에게 물어봐요</span><b>“내 말에서 무엇이 가장 잘 들렸어?”</b></div>' +
    '<div class="kick ' + r.form + '">' + f.scale + ' · ' + c[0] + '</div>' +
    [1, 2].map(function (i) { return '<button type="button" class="opt pick' + (st.check === i ? ' on' : '') + '" style="min-height:60px;font-size:17px" data-act="chk" data-i="' + i + '" aria-pressed="' + (st.check === i) + '">' + c[i] + '</button>'; }).join('') +
    (st.check === 2 ? monk(c[3]) : '') +
    '<div class="grow"></div><div class="row"><button type="button" class="btn ghost" data-act="again">한 번 더</button><a class="btn w2" href="' + base + '/card">카드 남기기 →</a></div>');
}
function startTimer(r) {
  SP.phase = 2; SP.left = 30; SP.msg = ''; render();
  clearInterval(tick);
  tick = setInterval(function () { SP.left--; var e = document.getElementById('clk'); if (e) e.textContent = SP.left; if (SP.left <= 0) finishSay(); }, 1000);
  if (SP.rec) {
    if (!navigator.mediaDevices || !window.MediaRecorder) { SP.msg = '이 휴대폰에서는 녹음이 안 돼요. 시간만 잴게요.'; return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      if (SP.phase !== 2) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      var chunks = []; REC = new MediaRecorder(stream);
      REC.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      REC.onstop = function () { stream.getTracks().forEach(function (t) { t.stop(); }); if (SP.audio) URL.revokeObjectURL(SP.audio); SP.audio = URL.createObjectURL(new Blob(chunks, { type: REC.mimeType })); if (SP.phase === 3) render(); };
      REC.start();
    }, function () { SP.msg = '마이크를 쓸 수 없어요. 시간만 잴게요.'; var e = document.querySelector('.clock'); if (e && SP.phase === 2) e.insertAdjacentHTML('afterend', '<p class="note center" role="status">' + SP.msg + '</p>'); });
  }
}
function finishSay() { clearInterval(tick); SP.phase = 3; if (REC && REC.state === 'recording') REC.stop(); render(); }

/* ---------- 카드와 도장 ---------- */
function chips(list, key, cur) { return '<div class="chips">' + list.map(function (t, i) { return '<button type="button" class="chip" data-act="chip" data-k="' + key + '" data-i="' + i + '" aria-pressed="' + (cur === i) + '">' + t + '</button>'; }).join('') + '</div>'; }
function card(r) {
  var st = rs(r.id), sp = steps(st), base = '#/room/' + r.id; st.card = st.card || {};
  return scr(top(base + '/speak', '앞으로', sp.n + '걸음 가운데 ' + sp.card + ' · 카드') + bar(sp.card, sp.n) + '<h1 tabindex="-1">세 가지만 남겨요</h1>' +
    '<div class="grp"><label class="lab" for="idea"><i>1</i> 내가 고른 아이디어</label><input id="idea" type="text" maxlength="80" data-k="idea" placeholder="한 줄이면 돼요" value="' + h(st.card.idea || '') + '"></div>' +
    '<div class="grp"><div class="lab"><i>2</i> 들은 사람은 어땠어요?</div>' + chips(REACT, 'react', st.card.react) + '</div>' +
    '<div class="grp"><div class="lab"><i>3</i> 해 보니 무엇이 달라졌어요?</div>' + chips(CHANGED, 'changed', st.card.changed) + '</div>' +
    '<p class="note">' + (r.page ? '더 자세한 경험카드는 책 ' + (r.page + 9) + '쪽에 손으로 써요. 여기에는 도장과 함께 세 가지만 남아요.' : '책 밖의 방이라 이 세 가지가 내 경험카드예요. 도장 뒤에 그림으로 저장할 수 있어요.') + '</p>' +
    '<div class="grow"></div><button type="button" class="btn" data-act="stamp">도장 받기 →</button>');
}
function stamp(r) {
  var f = FORMS[r.form], st = rs(r.id), n = stamps(), nx = nextRoom(), dots = '';
  if (!st.done) return card(r);
  if (!r.page) return stampLib(r);
  for (var i = 0; i < 6; i++) dots += '<span' + (i < n ? ' class="on"' : '') + '></span>';
  return scr('<div class="top"><span>' + h(r.short) + '의 방</span><span>도장</span></div>' +
    '<div class="seal"><small>' + f.ko + '</small><b>' + h(r.short) + '</b><small>내 말로 말했음</small></div>' +
    '<h1 class="center" tabindex="-1">' + (n >= 6 ? '도장 여섯 개를 다 모았어요!' : '도장을 받았어요') + '</h1>' +
    '<div class="dots" role="img" aria-label="도장 여섯 개 가운데 ' + n + '개">' + dots + '</div>' +
    monk(nx ? '잘했네. 다음에는 ' + h(nx.short) + '의 방에서 보세.' : '여섯 방을 다 걸었구먼. 이제 자네 말은 자네 것일세. 논리공장에 생각코딩이 열렸다네.') +
    (nx ? '<div class="card"><div class="kick">다음 방</div><b style="font-size:19px">' + h(nx.short) + ' · ' + h(nx.title) + '</b><div class="note">책 ' + nx.page + '쪽부터 읽고, ' + (nx.page + 9) + '쪽의 QR을 찍어요.</div></div>' : '') +
    '<div class="grow"></div><button type="button" class="btn ghost" data-act="img" data-id="' + r.id + '">카드를 그림으로 저장</button>' +
    '<a class="btn" href="#/home">내 도장판 보기 →</a><a class="link" href="#/adult">어른에게 휴대폰을 돌려줘요 →</a>');
}

function stampLib(r) {
  var f = FORMS[r.form], nl = nextLib(r), m = libDone();
  return scr('<div class="top"><span>' + h(r.short) + '의 방</span><span>책 밖의 방 · 도장</span></div>' +
    '<div class="seal"><small>' + f.ko + '</small><b>' + h(r.short) + '</b><small>내 말로 말했음</small></div>' +
    '<h1 class="center" tabindex="-1">도장을 받았어요</h1><p class="sub center">책 밖에서 만난 창업자 ' + m + '명</p>' +
    monk(nl ? '잘했네. 같은 ' + f.ko + '으로 말한 ' + h(nl.short) + '도 기다리고 있다네.' : '이 틀의 창업자를 다 만났구먼. 자네 말이 단단해졌네.') +
    (nl ? '<a class="card go" href="#/room/' + nl.id + '"><div class="kick">다음에 만날 창업자</div><b style="font-size:19px;color:var(--ink)">' + h(nl.short) + ' · ' + h(nl.title) + '</b></a>' : '') +
    '<div class="grow"></div><button type="button" class="btn ghost" data-act="img" data-id="' + r.id + '">카드를 그림으로 저장</button>' +
    '<a class="btn" href="#/home">내 도장판 보기 →</a><a class="link" href="#/adult">어른에게 휴대폰을 돌려줘요 →</a>');
}
function more(form) {
  var f = FORMS[form]; if (!f) return home();
  var list = libRooms(form), open = formOpen(form);
  return scr(top('#/home', '도장판', '책 밖의 방') + '<div><div class="kick ' + form + '">' + f.ko + ' · ' + f.ask + '</div><h1 class="big" tabindex="-1">' + f.ko + ' 창업자들</h1>' +
    '<p class="sub">책에는 없는 창업자 ' + list.length + '명이에요. 같은 ' + f.ko + ' 네 칸으로 말해요.</p></div>' +
    (open ? '' : '<div class="lock">' + LOCK + '<div><b>아직 잠겨 있어요</b><span>책에서 ' + formRooms(form).map(function (b) { return h(b.short); }).join('과 ') + '의 방을 먼저 마치면 열려요.</span></div></div>') +
    '<div class="tiles">' + list.map(function (r) { var d = isDone(r.id);
      return '<a class="tile' + (d ? ' done' : open ? ' next' : '') + '" href="#/room/' + r.id + '"><b>' + h(r.short) + '</b><span>' + (d ? '도장 받음' : open ? '만나러 가기' : '잠김') + '</span><small>' + h(r.title) + '</small></a>'; }).join('') + '</div>' +
    '<div class="grow"></div>' + tabs('home'), 'tabbed');
}

/* ---------- 도장판 · 논리공장 ---------- */
function home() {
  var nx = nextRoom(), n = stamps();
  return scr('<div class="hd" style="margin-top:8px"><h1 class="big" tabindex="-1">내 도장판</h1><span>도장 ' + n + ' / 6</span></div>' +
    (nx ? '<a class="nextroom" href="#/room/' + nx.id + '"><span>' + (n ? '다음 방' : '첫 번째 방') + ' · 책 ' + nx.page + '쪽부터</span><b>' + h(nx.short) + '의 방 들어가기 →</b></a>'
      : '<a class="nextroom" href="#/factory"><span>여섯 방을 다 걸었어요</span><b>논리공장에서 생각코딩 하기 →</b></a>') +
    FKEYS.map(function (k) { var f = FORMS[k]; return '<div class="grp"><div>' + f.ko + ' · ' + f.ask + '</div><div class="tiles">' + formRooms(k).map(function (r) { var d = isDone(r.id), x = nx && nx.id === r.id;
      return '<a class="tile' + (d ? ' done' : x ? ' next' : '') + '" href="#/room/' + r.id + '"><b>' + h(r.short) + '</b><span>' + (d ? '도장 받음' : x ? '다음 방' : '아직') + '</span><small>책 ' + r.page + '쪽</small></a>'; }).join('') + '</div></div>'; }).join('') +
    '<div class="grp" style="margin-top:6px"><div>책 밖의 창업자 · 만난 사람 ' + libDone() + ' / ' + D.library.length + '</div>' +
    FKEYS.map(function (k) { var f = FORMS[k], l = libRooms(k), dn = l.filter(function (r) { return isDone(r.id); }).length;
      return formOpen(k) ? '<a class="play" href="#/more/' + k + '"><small class="kick ' + k + '">' + f.ko + ' · 열렸어요</small><b>' + f.ko + ' 창업자 ' + l.length + '명</b><span>' + (dn ? dn + '명 만났어요 · ' : '') + '만나러 가기 →</span></a>'
        : '<a class="lock" href="#/more/' + k + '" style="color:var(--ink)">' + LOCK + '<div><b>' + f.ko + ' 창업자 ' + l.length + '명</b><span>' + formRooms(k).map(function (r) { return h(r.short); }).join('과 ') + '의 방을 마치면 열려요.</span></div></a>'; }).join('') + '</div>' +
    '<div class="grow"></div>' + tabs('home'), 'tabbed');
}
function factory() {
  var can = '', soon = '';
  FKEYS.forEach(function (k) { var f = FORMS[k], open = formOpen(k), rooms = formRooms(k), hidden = 0;
    D.practice[k].forEach(function (q) { if (open || S.practice[q.id]) can += '<a class="play" href="#/factory/' + q.id + '"><small class="kick ' + k + '">워드댄싱 · ' + f.ko + '</small><b>' + h(q.sit) + '</b><span>' + (S.practice[q.id] ? '풀어 봤어요 · 다시 하기 →' : '새 블록 · 조립하기 →') + '</span></a>'; else hidden++; });
    if (hidden) soon += '<div class="lock">' + LOCK + '<div><b>' + f.ko + ' 블록 ' + hidden + '개</b><span>' + rooms.map(function (r) { return h(r.short); }).join('과 ') + '의 방을 마치면 열려요.</span></div></div>'; });
  var all = stamps() >= 6;
  if (all) can += '<a class="play" href="/factory/"><small class="kick">생각코딩</small><b>앱 설계도 조립</b><span>도장 여섯 개로 열렸어요 →</span></a>';
  else soon += '<div class="lock">' + LOCK + '<div><b>생각코딩 · 앱 설계도 조립</b><span>도장 6개를 다 모으면 열려요.</span></div></div>';
  return scr('<h1 class="big" tabindex="-1" style="margin-top:8px">논리공장</h1><p class="sub">블록으로 말을 조립해요. 도장을 모으면 새 블록이 열려요.</p>' +
    '<div class="kick">지금 할 수 있어요</div>' + (can || '<p class="sub">아직 없어요. 첫 번째 방에서 몸풀기 블록을 풀면 여기에 생겨요.</p>') +
    (soon ? '<div class="kick" style="color:var(--mute)">곧 열려요</div>' + soon : '') + '<div class="grow"></div>' + tabs('factory'), 'tabbed');
}
function play(pid) {
  var x = findPractice(pid); if (!x || !(formOpen(x.form) || S.practice[pid])) return factory();
  var f = FORMS[x.form], g = game('play-' + pid, x.form, x.q.blocks), head = top('#/factory', '논리공장', '워드댄싱 · ' + f.ko) +
    '<div class="box"><span class="kick ' + x.form + '">' + f.ko + ' · ' + f.ask + '</span><b>' + h(x.q.sit) + '.</b> ' + h(x.q.desc) + '</div>';
  if (!g.done) return scr(head + g.html + '<div class="grow"></div>');
  if (!S.practice[pid]) { S.practice[pid] = 1; save(); }
  return scr(head + '<h1 tabindex="-1">버그가 없어요. 소리 내어 읽어 봐요</h1><div class="said">' + h(g.said) + '</div><div class="grow"></div>' +
    '<div class="row"><button type="button" class="btn ghost" data-act="replay">다시 하기</button><a class="btn w2" href="#/factory">다른 블록 →</a></div>');
}

/* ---------- 어른 ---------- */
function lastDone() { var best = null, t = 0; D.order.concat(D.library).forEach(function (id) { var s = S.rooms[id]; if (s && s.done && (s.doneAt || 1) >= t) { t = s.doneAt || 1; best = D.rooms[id]; } }); return best; }
function adult() {
  var r = lastDone(), nx = nextRoom(), today;
  if (r) { var c = rs(r.id).card || {}; today = '<b style="font-size:18px">' + h(r.short) + '의 방 · 책 도장 ' + stamps() + ' / 6' + (libDone() ? ' · 책 밖 ' + libDone() + '명' : '') + '</b><div>' + (c.idea ? '고른 아이디어: “' + h(c.idea) + '” ' : '') + (c.react != null ? '들은 사람: ' + REACT[c.react] + '. ' : '') + (c.changed != null ? '달라진 점: ' + CHANGED[c.changed] + '.' : '') + '</div>'; }
  else today = '<b style="font-size:18px">아직 받은 도장이 없습니다</b><div>' + (nx ? '책 ' + nx.page + '쪽 ' + h(nx.short) + '부터 시작합니다.' : '') + '</div>';
  var qr = r || nx;
  return scr('<h1 class="big" tabindex="-1" style="margin-top:8px">어른 화면</h1>' +
    '<div class="box"><span class="kick" style="color:var(--mute)">' + (r ? '가장 최근에 아이가 한 일' : '시작 전') + '</span>' + today + '</div>' +
    (qr ? '<div class="kick">이것만 물어봐 주세요' + (qr.page ? ' · 책 ' + (qr.page + 2) + '쪽' : ' · ' + h(qr.short) + '의 방') + '</div>' + qr.talk.slice(0, 2).map(function (t) { return '<div class="q">“' + h(t) + '”</div>'; }).join('') : '') +
    (r ? '<div class="kick">기록 지키기 · 이 휴대폰에만 남습니다</div><button type="button" class="btn navy" style="font-size:17px;min-height:56px" data-act="img" data-id="' + r.id + '">' + h(r.short) + ' 카드를 그림으로 저장</button>' : '') +
    '<div class="more"><a href="#/adult/grow"><span><b>말하기 성장표</b><small>시작 전 · 책을 마친 뒤 · 한 달 뒤</small></span><span aria-hidden="true">→</span></a>' +
    '<a href="#/adult/start"><span><b>처음 안내 다시 보기</b><small>함께 쓰는 법 네 가지</small></span><span aria-hidden="true">→</span></a>' +
    '<a href="https://3f3b.vercel.app/" target="_blank" rel="noopener"><span><b>저울달기 · 중급 · 창업자 서재</b><small>책을 마친 뒤에 넘어갑니다 (BALANCE 3 사이트)</small></span><span aria-hidden="true">→</span></a></div>' +
    '<p class="note">이야기의 출처는 방마다 적었습니다. 견주기의 밑줄은 교육용으로 고친 곳이며 창업자가 실제로 한 말이 아닙니다. 이 앱은 인물을 평가하지 않습니다.</p>' +
    '<div class="grow"></div>' + tabs('adult'), 'adult tabbed');
}
var GT = ['시작 전', '책을 마친 뒤', '한 달 뒤'], GROW = [['주장', '하고 싶은 말을 첫 문장에 말해요.'], ['근거', '“왜냐하면”으로 까닭을 말해요.'], ['증명', '누가 확인해도 같은 사실이나 예를 들어요.'], ['전달', '네 칸을 30초 안에 또렷하게 말해요.'], ['응답', '“왜?”, “그래서?”라는 질문에 다시 답해요.']], gt = 0;
function grow() {
  var g = S.growth[gt] = S.growth[gt] || {};
  return scr(top('#/adult', '어른 화면', '책 85쪽') + '<h1 tabindex="-1">말하기 성장표</h1><p class="sub">아이와 함께 표시해 주세요. 시험이 아닙니다. 지난번과 무엇이 달라졌는지 봅니다.</p>' +
    '<div class="seg" role="group" aria-label="언제">' + GT.map(function (t, i) { return '<button type="button" data-act="gt" data-i="' + i + '" aria-pressed="' + (gt === i) + '">' + t + '</button>'; }).join('') + '</div>' +
    GROW.map(function (x, i) { return '<div class="grow-row"><div><b>' + x[0] + '</b> <span>' + x[1] + '</span></div><div class="seg" role="group" aria-label="' + x[0] + '">' + ['아직 어려워요', '가끔 해요', '스스로 해요'].map(function (t, v) { return '<button type="button" data-act="gv" data-r="' + i + '" data-v="' + (v + 1) + '" aria-pressed="' + (g[i] === v + 1) + '">' + t + '</button>'; }).join('') + '</div></div>'; }).join('') +
    '<div class="grow"></div><a class="btn navy" href="#/adult">다 했습니다</a>', 'adult');
}

/* ---------- 카드 그림 ---------- */
function cardImage(id) {
  var r = D.rooms[id], st = rs(id), c = st.card || {}, f = FORMS[r.form], W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var x = cv.getContext('2d'), font = function (w, s) { x.font = w + ' ' + s + 'px "Noto Sans KR", sans-serif'; };
  function wrap(t, px, y, maxW, lh) { var line = ''; for (var i = 0; i < t.length; i++) { if (x.measureText(line + t[i]).width > maxW && line) { x.fillText(line, px, y); y += lh; line = t[i] === ' ' ? '' : t[i]; } else line += t[i]; } if (line) { x.fillText(line, px, y); y += lh; } return y; }
  x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1d6a47'; x.lineWidth = 12; x.strokeRect(36, 36, W - 72, H - 72);
  x.fillStyle = '#595959'; font(700, 34); x.fillText('나의 경험카드 · ' + f.ko, 96, 150);
  x.fillStyle = '#1a1a1a'; font(900, 72); x.fillText(r.short + '처럼 말하기', 96, 250);
  var d = new Date(st.doneAt || Date.now()); x.fillStyle = '#595959'; font(500, 34); x.fillText(d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일', 96, 310);
  var y = 430; [['내가 고른 아이디어', c.idea || '(책에 적었어요)'], ['들은 사람의 반응', c.react != null ? REACT[c.react] : '(책에 적었어요)'], ['해 보니 달라진 점', c.changed != null ? CHANGED[c.changed] : '(책에 적었어요)']].forEach(function (p) {
    x.fillStyle = '#1d6a47'; font(700, 36); x.fillText(p[0], 96, y); y += 64; x.fillStyle = '#1a1a1a'; font(700, 50); y = wrap(p[1], 96, y, W - 192, 70) + 56; });
  x.save(); x.translate(W - 250, H - 260); x.rotate(-0.14); x.strokeStyle = '#8E1B1B'; x.fillStyle = '#8E1B1B'; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 130, 0, Math.PI * 2); x.stroke();
  x.textAlign = 'center'; font(900, 46); x.fillText(r.short, 0, 8); font(700, 26); x.fillText('내 말로 말했음', 0, 56); x.restore();
  x.fillStyle = '#595959'; font(500, 28); x.fillText('삼지작법으로 창업자처럼 말하기 · 초급', 96, H - 96);
  var a = document.createElement('a'); a.download = '경험카드_' + r.short + '.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- 길 ---------- */
var lastHash = null;
function render() {
  var p = location.hash.replace(/^#\/?/, '').split('/'), html, r = D.rooms[p[1]];
  if (p[0] !== 'room' || p[2] !== 'speak') stopAll();
  if (!S.seenAdult && p[0] !== 'adult') html = adultStart();
  else if (p[0] === 'room' && r) { var pages = { read: read, find: find, warm: warm, speak: speak, card: card, stamp: stamp }; html = pages[p[2]] && isOpen(r) && !(p[2] === 'warm' && !r.page) ? pages[p[2]](r, +p[3] || 0) : arrive(r); }
  else if (p[0] === 'factory') html = p[1] ? play(p[1]) : factory();
  else if (p[0] === 'more') html = more(p[1]);
  else if (p[0] === 'adult') html = p[1] === 'start' ? adultStart(true) : p[1] === 'grow' ? grow() : adult();
  else html = home();
  var keep = document.activeElement && document.activeElement.id === 'idea';
  app.innerHTML = html;
  if (lastHash !== location.hash) { lastHash = location.hash; window.scrollTo(0, 0); }
  var h1 = app.querySelector('h1'); if (h1 && !keep) h1.focus({ preventScroll: true });
}
app.addEventListener('click', function (e) {
  var b = e.target.closest('[data-act]'); if (!b) return;
  var a = b.getAttribute('data-act'), i = +b.getAttribute('data-i'), p = location.hash.replace(/^#\/?/, '').split('/'), r = D.rooms[p[1]], st = r && rs(r.id);
  if (a === 'adultok') { S.seenAdult = 1; save(); }
  else if (a === 'pre') { st.pre = i; save(); }
  else if (a === 'blk') { if (b.getAttribute('data-ok')) { G.cell++; G.bad = -1; } else G.bad = i; }
  else if (a === 'replay') { G.key = ''; }
  else if (a === 'rec') { SP.rec = !SP.rec; }
  else if (a === 'say') { if (SP.phase === 0) SP.phase = 1; else if (SP.phase === 1) { startTimer(r); return; } else { finishSay(); return; } }
  else if (a === 'again') { SP.phase = 1; SP.left = 30; SP.msg = ''; }
  else if (a === 'chk') { st.check = i; save(); }
  else if (a === 'chip') { st.card = st.card || {}; st.card[b.getAttribute('data-k')] = i; save(); }
  else if (a === 'stamp') { st.card = st.card || {}; var inp = document.getElementById('idea'); if (inp) st.card.idea = inp.value.trim(); if (!st.done) { st.done = 1; st.doneAt = Date.now(); } save(); location.hash = '#/room/' + r.id + '/stamp'; return; }
  else if (a === 'img') { cardImage(b.getAttribute('data-id')); b.textContent = '저장했어요. 사진첩이나 내려받기 폴더를 봐요'; return; }
  else if (a === 'gt') { gt = i; }
  else if (a === 'gv') { var g = S.growth[gt] = S.growth[gt] || {}; g[b.getAttribute('data-r')] = +b.getAttribute('data-v'); save(); }
  render();
});
app.addEventListener('input', function (e) {
  if (e.target.id !== 'idea') return; var p = location.hash.replace(/^#\/?/, '').split('/'), st = rs(p[1]); st.card = st.card || {}; st.card.idea = e.target.value; save();
});
window.addEventListener('hashchange', render);
// 책의 QR: /?f=<방 id> 로 들어오면 그 방으로 바로 간다.
var f = new URLSearchParams(location.search).get('f');
if (f && D.rooms[f]) history.replaceState(null, '', '/#/room/' + f);
render();
})();
