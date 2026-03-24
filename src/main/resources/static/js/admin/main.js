/* ══════════════════════════════════════════════════════
   main.js  |  공통 유틸 (모달·시계·권한토글·AJAX 래퍼)
   모든 페이지에서 공통으로 로드
══════════════════════════════════════════════════════ */

/* ── 시계 ── */
function updateClock() {
  const n = new Date(), p = v => String(v).padStart(2,'0');
  const el = document.getElementById('clock');
  if (el) el.textContent =
    `${n.getFullYear()}-${p(n.getMonth()+1)}-${p(n.getDate())} ${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())}`;
}

/* ── 모달 ── */
function openModal(id)  { const el = document.getElementById(id); if (el) el.classList.add('open'); }
function closeModal(id) { const el = document.getElementById(id); if (el) el.classList.remove('open'); }

// 오버레이 배경 클릭으로 닫기
document.addEventListener('click', e => {
  if (e.target.classList.contains('overlay')) e.target.classList.remove('open');
});
// ESC 닫기
document.addEventListener('keydown', e => {
  if (e.key === 'Escape')
    document.querySelectorAll('.overlay.open').forEach(o => o.classList.remove('open'));
});

/* ── 테이블 행 선택 ── */
function selectRow(tr) {
  const tbody = tr.closest('tbody');
  if (tbody) tbody.querySelectorAll('tr').forEach(r => r.classList.remove('row-selected'));
  tr.classList.add('row-selected');
}

/* ── 권한 토글 ── */
function togglePerm(btn, type) {
  const wrap = btn.closest('.perm-toggle');
  wrap.querySelectorAll('.perm-btn').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  // TODO: 실제 권한 변경 AJAX 호출
  // const accountId = btn.closest('tr').dataset.id;
  // _ajax('PATCH', `/api/admin/accounts/${accountId}/permission`, { type });
}

/* ── 계정 필터 세그먼트 ── */
function filterAccounts(el, type) {
  document.querySelectorAll('#acct-seg .seg-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  _ajax('GET', '/api/admin/accounts', { type }, (err, data) => {
    if (!err) renderAccountTable(data?.list ?? []);
  });
}

/* ══════════════════════════════════════════════════════
   공통 AJAX 래퍼
   실제 사용 시 아래 주석 해제하고 mock 부분 삭제
══════════════════════════════════════════════════════ */
function _ajax(method, url, data, cb) {

  /* ── jQuery $.ajax 패턴 ─────────────────────────
  $.ajax({
    method,
    url,
    contentType : 'application/json',
    data        : method === 'GET' ? data : JSON.stringify(data),
    headers     : { 'X-CSRF-TOKEN': $('meta[name="_csrf"]').attr('content') },
    success : res  => cb && cb(null, res),
    error   : err  => cb && cb(err,  null),
  });
  ──────────────────────────────────────────────── */

  /* ── fetch 패턴 ─────────────────────────────────
  const csrfToken  = document.querySelector('meta[name="_csrf"]')?.content;
  const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.content;

  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(csrfHeader && { [csrfHeader]: csrfToken }),
    },
  };
  if (method !== 'GET') opts.body = JSON.stringify(data);

  fetch(url, opts)
    .then(r => r.json())
    .then(res => cb && cb(null, res))
    .catch(err => cb && cb(err,  null));
  ──────────────────────────────────────────────── */

  // 개발 중 mock
  console.log(`[AJAX] ${method} ${url}`, data);
  cb && cb(null, { success: true });
}

/* ── 초기화 ── */
document.addEventListener('DOMContentLoaded', () => {
  updateClock();
  setInterval(updateClock, 1000);
});
