/**
 * SJ 지구과학 문제은행(EarthTest) 기록용 Apps Script
 *
 * 만드는 시트(탭) — setup()을 한 번 실행하면 자동으로 생겨요.
 *   학생명단 : 학번 | 이름 | 비밀번호        ← 선생님이 채워 넣기
 *   접속기록 : 시각 | 학번 | 이름 | 구분 | 기기 | 과목
 *   풀이기록 : 시각 | 학번 | 이름 | 문제ID | 문제 | 결과 | 과목
 *   체크     : 학번 | 이름 | 과목 | 문제ID | 문제 | 시각     (학생이 별표한 문제, 지금 상태)
 *   오답     : 학번 | 이름 | 과목 | 문제ID | 문제 | 시각     (마지막으로 틀린 채로 남은 문제, 지금 상태)
 *
 * 비밀번호 칸을 비워 두면, 그 학생이 처음 로그인할 때 입력한 비밀번호가 등록돼요.
 */

const SHEETS = {
  students: ['학생명단', ['학번', '이름', '비밀번호']],
  visits:   ['접속기록', ['시각', '학번', '이름', '구분', '기기', '과목']],
  log:      ['풀이기록', ['시각', '학번', '이름', '문제ID', '문제', '결과', '과목']],
  checks:   ['체크',     ['학번', '이름', '과목', '문제ID', '문제', '시각']],
  wrong:    ['오답',     ['학번', '이름', '과목', '문제ID', '문제', '시각']],
};

/* 기록할 스프레드시트 찾기
   - 시트에서 '확장 프로그램 → Apps Script'로 만든 경우: 그 시트를 사용
   - script.google.com에서 따로 만든 경우: 처음 setup() 때 'EarthTest 기록' 시트를 새로 만들어 연결 */
function ss_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('EarthTest 기록');
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

/** 처음 한 번만 실행: 탭과 머리글을 만들어요. (이미 있으면 그대로 둬요) */
function setup() {
  const ss = ss_();
  Object.keys(SHEETS).forEach(k => {
    const [name, head] = SHEETS[k];
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#e6f4f1');
      sh.setFrozenRows(1);
    }
  });
  // 학번·비밀번호는 글자로 저장 (앞자리 0이 사라지지 않게)
  ss.getSheetByName(SHEETS.students[0]).getRange('A:C').setNumberFormat('@');
  const first = ss.getSheets()[0];
  if (first.getName() === 'Sheet1' || first.getName() === '시트1') {
    if (first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
  }
  Logger.log('기록 시트 주소: ' + ss.getUrl());
}

function doGet() {
  return json_({ ok: true, msg: 'EarthTest 기록 서버가 작동 중이에요.' });
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: '요청 형식이 잘못됐어요.' }); }
  try {
    const subject = String(req.subject || '');
    const stu = auth_(String(req.id || '').trim(), String(req.pw || '').trim());
    if (!stu.ok) return json_(stu);

    if (req.action === 'login') {
      addRow_('visits', [new Date(), stu.id, stu.name, '로그인', req.dev || '', subject]);
      return json_(state_(stu, subject));
    }
    if (req.action === 'load') {
      if (req.visit) addRow_('visits', [new Date(), stu.id, stu.name, '접속', req.dev || '', subject]);
      return json_(state_(stu, subject));
    }
    if (req.action === 'sync') {
      sync_(stu, subject, req.ops || []);
      return json_({ ok: true });
    }
    return json_({ ok: false, error: '알 수 없는 요청이에요: ' + req.action });
  } catch (err) {
    return json_({ ok: false, error: '서버 오류: ' + err.message });
  }
}

/* ---------- 로그인 확인 ---------- */
function auth_(id, pw) {
  if (!id || !pw) return { ok: false, code: 'auth', error: '학번과 비밀번호를 모두 입력해 주세요.' };
  const sh = sheet_('students');
  const rows = sh.getDataRange().getDisplayValues();
  for (let r = 1; r < rows.length; r++) {
    if (String(rows[r][0]).trim() !== id) continue;
    const name = String(rows[r][1]).trim();
    const saved = String(rows[r][2]).trim();
    if (!saved) {                                   // 비밀번호가 비어 있으면 처음 입력한 것으로 등록
      const lock = LockService.getScriptLock(); lock.waitLock(10000);
      try { sh.getRange(r + 1, 3).setNumberFormat('@').setValue(pw); } finally { lock.releaseLock(); }
      return { ok: true, id, name };
    }
    if (saved !== pw) return { ok: false, code: 'auth', error: '비밀번호가 맞지 않아요.' };
    return { ok: true, id, name };
  }
  return { ok: false, code: 'auth', error: '등록되지 않은 학번이에요. 선생님께 문의해 주세요.' };
}

/* ---------- 학생의 현재 기록 (체크·오답 목록) ---------- */
function state_(stu, subject) {
  const pick = key => sheet_(key).getDataRange().getDisplayValues().slice(1)
    .filter(r => String(r[0]) === stu.id && String(r[2]) === subject).map(r => r[3]);
  return { ok: true, name: stu.name, checks: pick('checks'), oxWrong: pick('wrong') };
}

/* ---------- 기록 저장 ---------- */
function sync_(stu, subject, ops) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const now = new Date();
    const logRows = [];
    ops.forEach(op => {
      if (op.t === 'check') {
        removeRows_('checks', stu.id, subject, op.key);
        if (op.on) addRow_('checks', [stu.id, stu.name, subject, op.key, op.label || '', now]);
      } else if (op.t === 'ox') {
        logRows.push([now, stu.id, stu.name, op.sid, op.text || '', op.correct ? 'O' : 'X', subject]);
        removeRows_('wrong', stu.id, subject, op.sid);
        if (!op.correct) addRow_('wrong', [stu.id, stu.name, subject, op.sid, op.text || '', now]);
      }
    });
    if (logRows.length) {
      const sh = sheet_('log');
      sh.getRange(sh.getLastRow() + 1, 1, logRows.length, logRows[0].length).setValues(logRows);
    }
  } finally {
    lock.releaseLock();
  }
}

/* ---------- 도우미 ---------- */
function sheet_(key) {
  const [name, head] = SHEETS[key];
  const ss = ss_();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1); }
  return sh;
}
function addRow_(key, row) { sheet_(key).appendRow(row); }
function removeRows_(key, id, subject, qid) {
  const sh = sheet_(key);
  const rows = sh.getDataRange().getDisplayValues();
  for (let r = rows.length - 1; r >= 1; r--) {
    if (String(rows[r][0]) === id && String(rows[r][2]) === subject && String(rows[r][3]) === qid) sh.deleteRow(r + 1);
  }
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
