/* ══════════════════════════════════════════════════════
   dashboard.js
══════════════════════════════════════════════════════ */
const dashboard = (() => {
  function load() {
    _ajax('GET', '/api/admin/dashboard/kpi', {}, (err, data) => {
      if (err || !data) return;
      // document.querySelector('.kpi-total-rooms').textContent   = data.totalRooms;
      // document.querySelector('.kpi-current-guests').textContent = data.currentGuests;
      // document.querySelector('.kpi-today-checkin').textContent  = data.todayCheckIn;
      // document.querySelector('.kpi-stock-alert').textContent    = data.stockAlert;
    });
    _ajax('GET', '/api/admin/dashboard/stock/alerts', {}, (err, data) => {
      if (err || !data) return;
      // renderAlertList(data.list);
    });
  }
  return { load };
})();

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('page-dashboard')) dashboard.load();
});


/* ══════════════════════════════════════════════════════
   reservation.js
══════════════════════════════════════════════════════ */
const reservation = (() => {

  const STATUS_MAP = {
    Reserved: { label: '대기', class: 'badge-yellow' },
    In: { label: '체크인', class: 'badge-blue' },
    Out: { label: '체크아웃', class: 'badge-orange' },
    Cancelled: { label: '취소', class: 'badge-red' }
  };

  /** 예약 목록 조회 */
  function search() {
    const keyword = document.querySelector('#res-keyword')?.value.trim();
    const date    = document.querySelector('#res-date')?.value;
    const status  = document.querySelector('#res-status')?.value;
    console.log(keyword, date, status)
    if (!keyword && !date && !status) {
      alert("검색어를 입력하세요");
      return;
    }

    const params = new URLSearchParams();

    if (keyword) params.append("keyword", keyword);
    if (date) params.append("date", date);

    const statusMap = {
      CONFIRMED: "Reserved",
      CHECKIN: "In",
      CHECKOUT: "Out",
      CANCELLED: "Cancelled",
      PENDING: "Reserved"
    };

    if (status) {
      params.append("status", statusMap[status]);
      console.log(statusMap[status])
    }

    _ajax('GET', `/admin/reservation/search?${params.toString()}`, {}, (err, data) => {
      if (err) return;
      renderTable(data);
    });
  }

  /** 예약 상세 로드 → 모달 */
  function loadDetail(id) {
    console.log("checked id:", id)
    currentResId = id;
    _ajax('GET', `/admin/reservation/${id}`, {}, (err, data) => {
      if (err) return;

      document.querySelector('#res-edit-checkin').value = data.checkinDate;
      document.querySelector('#res-edit-checkout').value = data.checkoutDate;

      console.log("detail data:", data);

      const set = (sel, val) => {
        const el = document.querySelector(sel);
        if (el) el.textContent = val ?? '-';
      };

      set('#detail-id', data.reservationId);
      console.log(data.reservationId);
      set('#detail-guest', data.memberName);
      console.log(data.memberName);
      set('#detail-room', data.roomNo);
      console.log(data.roomNo);
      set('#detail-checkin', data.checkinDate);
      console.log(data.checkinDate);
      set('#detail-checkout', data.checkoutDate);
      console.log(data.checkoutDate);
      set('#detail-people', data.regPeople);
      console.log(data.regPeople);

      loadRoomOptions(data.roomNo);

      // _fillDetailModal(data);
      openModal('modal-res-detail');
    });
  }

  /** 저장 */
  function save(id) {
    const payload = {
      checkinDate  : document.querySelector('#res-edit-checkin')?.value,
      checkoutDate : document.querySelector('#res-edit-checkout')?.value,
      roomNo   : Number(document.querySelector('#res-edit-room')?.value),
      memo     : document.querySelector('#res-edit-memo')?.value,
    };
    _ajax('PUT', `/admin/reservation/${id}`, payload, (err) => {
      if (err) { alert('저장 실패'); return; }
      closeModal('modal-res-detail');
      loadReservations();
    });
  }

  /** 상태 변경 */
  function changeStatus(id, status) {
    console.log("id: " + id)

    _ajax('PUT', `/admin/reservation/${id}/status`, { status }, (err) => {
      if (err) { alert('상태 변경 실패'); return; }
      alert(status + '으로 변경되었습니다.')
    });
  }

  function renderTable(list) {
    const tbody = document.getElementById('tbody-reservations');
    if (!tbody) return;
    tbody.innerHTML = list.map(r => `
      <tr onclick="selectRow(this)">
        <td class="fw700">${r.reservationId}</td>
        <td>${r.memberName}</td>
        <td>${r.roomNo}</td>
        <td>${r.checkinDate}</td>
        <td>${r.checkoutDate}</td>
        <td><span class="badge ${STATUS_MAP[r.status]?.class || 'badge-gray'}">${STATUS_MAP[r.status]?.label || r.status}</span></td>
        <td>
          <button class="btn btn-ghost btn-xs"
            onclick="reservation.loadDetail('${r.reservationId}');event.stopPropagation()">상세</button>
        </td>
      </tr>`).join('');
  }

  function loadRoomOptions(selectedRoomNo = null) {
    _ajax('GET', '/admin/reservation/rooms', {}, (err, list) => {
      if (err) return;

      const select = document.getElementById('res-edit-room');
      if (!select) return;

      select.innerHTML = list.map(roomNo => `
      <option value="${roomNo}" ${roomNo === selectedRoomNo ? 'selected' : ''}>
        ${roomNo}호
      </option>
    `).join('');
    });
  }

  function loadReservations() {
    _ajax('GET', '/admin/reservation/list', {}, (err, data) => {
      if (err) return;
      renderTable(data);
    });
  }

  return { search, loadDetail, save, changeStatus };
})();


/* ══════════════════════════════════════════════════════
   room.js
══════════════════════════════════════════════════════ */
const room = (() => {
  function load(id) {
    _ajax('GET', `/admin/room/list/${id}`, {}, (err, data) => {
      if (err) return;
      renderGrid(data)
    });
  }
  const CHIP = {
    CHECKIN: {
      class: 'chip-checkin',
      label: '체크인',
      status: 'Occupied'
    },
    CHECKOUT: {
      class: 'chip-checkout',
      label: '체크아웃대기',
      status: 'Cleaning Required'
    },
    CLEANING: {
      class: 'chip-cleaning',
      label: '청소중',
      status: 'Cleaning'
    },
    INSPECT: {
      class: 'chip-inspect',
      label: '점검중',
      status: 'Maintenance'
    },
    EMPTY: {
      class: 'chip-empty',
      label: '공실',
      status: 'Available'
    }
  };

  const STATUS_MAP = {
    Cleaning: 'CLEANING',
    Maintenance: 'INSPECT',
    Occupied: 'CHECKIN',
    'Cleaning Required': 'CHECKOUT'
  };

  function switchFloor(btn) {
    document.querySelectorAll('.floor-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    const floor = btn.dataset.floor;
    _ajax('GET', `/admin/room/${floor}`, { floor }, (err, data) => {
      if (err) return;
      console.log(floor);
      renderGrid(data);
    });
  }

  function renderGrid(list) {
    const grid = document.getElementById('room-grid');
    if (!grid) return;

    grid.innerHTML = list.map(r => {
      const key = STATUS_MAP[r.currentStatus] || 'EMPTY';
      const chip = CHIP[key];

      return `
      <div class="room-card ${chip.card}" onclick="room.openDetail('${r.roomFloor}', '${r.roomNo}')">
        <div class="room-num">${r.roomNo}</div>
        <div class="room-type">${r.roomName}</div>
        <div class="room-price">인원 ${r.maxPeople}명 · ₩${Number(r.basePrice).toLocaleString()}</div>
        <div class="room-status">
          <span class="room-chip ${chip.class}">${chip.label}</span>
        </div>
      </div>`;
    }).join('');
  }

  function openDetail(id ,no) {
    console.log(id);
    console.log(no);
    _ajax('GET', `/admin/room/${id}/${no}`, {}, (err, data) => {
      if (err) return;

      console.log(id)
      console.log(no)
      currentRoomId = no;
      console.log(data.currentStatus);

      document.getElementById('rd-no').textContent     = data.roomNo;
      document.getElementById('rd-name').value   = data.roomName;
      document.getElementById('rd-type').value   = data.roomType;
      document.getElementById('rd-view').value   = data.roomView;
      document.getElementById('rd-price').value  = data.basePrice;
      document.getElementById('rd-people').value = data.maxPeople;
      document.getElementById('rd-bed').value   = data.bedType;
      document.getElementById('rd-area').value   = data.area;
      document.getElementById('rd-status').value = data.currentStatus;

      openModal('modal-room-detail');
    });
  }

  function getCurrentFloor() {
    const activeTab = document.querySelector('.floor-tab.active');
    return activeTab ? activeTab.dataset.floor : null;
  }

  function search() {
    const keyword = document.querySelector('#room-keyword')?.value.trim();
    const status  = document.querySelector('#room-type-filter')?.value;
    const floor   = getCurrentFloor();

    console.log(keyword, status, floor)

    const params = new URLSearchParams();

    if (keyword) {
      params.append("keyword", keyword);
    }

    if (status !== null && status !== "") {
      params.append("type", status);
    }

    if (floor != null) {
      params.append("floor", floor);
    }

    console.log(params.toString());

    _ajax('GET', `/admin/room/search?${params.toString()}`, {}, (err, data) => {
      if (err) return;
      renderGrid(data);
    });
  }

  function register() {
    const payload = {
      roomNo       : document.querySelector('#reg-room-no')?.value,
      roomName     : document.querySelector('#reg-room-name')?.value,
      roomType     : document.querySelector('#reg-room-type')?.value,
      roomView     : document.querySelector('#reg-room-view')?.value,
      basePrice    : document.querySelector('#reg-room-price')?.value,
      maxPeople    : document.querySelector('#reg-room-people')?.value,
      bedType      : document.querySelector('#reg-room-bed')?.value,
      area         : document.querySelector('#reg-room-area')?.value,
      currentStatus   : document.querySelector('#reg-room-status')?.value,
    };
    _ajax('POST', '/admin/room', payload, (err) => {
      if (err) { alert('등록 실패'); return; }
      closeModal('modal-room-reg');
      openModal('modal-room-reg-done');
      alert("등록 성공");
      const floor = getCurrentFloor();
      load(floor);
    });
  }

  function modify() {
    const payload = {
      roomNo     : currentRoomId,
      roomName   : document.getElementById('rd-name').value,
      roomType   : document.getElementById('rd-type').value,
      roomView   : document.getElementById('rd-view').value,
      basePrice  : document.getElementById('rd-price').value,
      maxPeople  : document.getElementById('rd-people').value,
      bedType    : document.getElementById('rd-bed').value,
      area       : document.getElementById('rd-area').value,
      currentStatus : document.getElementById('rd-status').value
    };

    const floor = getCurrentFloor(); // 현재 층 필요

    console.log(floor)
    console.log("수정 payload:", payload);
    console.log(floor, currentRoomId)
    _ajax('PUT', `/admin/room/${floor}/${currentRoomId}`, payload, (err) => {
      if (err) {alert('수정 실패');return;}

      alert('수정 성공');

      closeModal('modal-room-detail');

      // 새로고침
      load(floor);
    });
  }

  function remove(id) {
    if (id == null) {
      alert("삭제할 객실 ID가 없습니다.");
      return;
    }
    console.log(id);
    _ajax('DELETE', `/admin/room/${id}`, {}, (err, data) => {
      if (err?.status === 409) { openModal('modal-room-delete-check'); return; }
      if (err) { alert('삭제 실패'); return; }
      console.log(id);
      console.log(data);
      alert("삭제 성공")
      closeModal('modal-room-detail');
      const floor = getCurrentFloor();
      load(floor);
    });
  }

  return { switchFloor, search, modify, openDetail, register, remove };
})();


/* ══════════════════════════════════════════════════════
   customer.js
══════════════════════════════════════════════════════ */
const customer = (() => {
  function search() {
    const keyword = document.querySelector('#cust-keyword')?.value.trim();
    console.log(keyword)
    if (!keyword) {
      alert("검색어를 입력하세요");
      return;
    }
    _ajax('GET', `/admin/customer/search?keyword=${encodeURIComponent(keyword)}`, { keyword }, (err, data) => {
      if (err) {
        console.log(err)
        return;
      }
      renderList(data);
    });
  }

  function loadDetail(id) {
    console.log('clicked id: ', id)
    _ajax('GET', `/admin/customer/${id}`, {}, (err, data) => {
      if (err) return;
      const set = (sel, val) => {
        const el = document.querySelector(sel);
        if (el) el.textContent = val ?? '-';
      };
      set('#cust-name',    data.memberName);
      console.log(data.memberName)
      set('#cust-phone',   data.memberPhone);
      console.log(data.memberPhone)
      set('#cust-birth',   data.memberBirth);
      console.log(data.memberBirth)
      set('#cust-cnt',     data.reservationCount + '회');
      console.log(data.reservationCount)
      set('#cust-pay',     '₩' + Number(data.totalPayment).toLocaleString());
      set('#cust-point',   data.memberPoint + ' pt');
      console.log(data.memberPoint)
      set('#cust-visit',   data.lastVisit);
    });
  }

  function renderList(list) {
    const tbody = document.getElementById('tbody-customers');
    if (!tbody) return;
    tbody.innerHTML = list.map(c => `
      <tr onclick="selectRow(this);customer.loadDetail('${c.memberNo}')">
        <td>${c.memberName}</td>
        <td>${c.memberPhone}</td>
        <td>${c.reservationCount}회</td>
      </tr>`).join('');
  }

  return { search, loadDetail };
})();


/* ══════════════════════════════════════════════════════
   refund.js
══════════════════════════════════════════════════════ */
const refund = (() => {
  function load(status) {
    _ajax('GET', '/api/admin/refunds', { status }, (err, data) => {
      if (err) return;
      renderTable(data?.list ?? []);
    });
  }

  function openRefundModal(id) {
    _ajax('GET', `/api/admin/refunds/${id}`, {}, (err, data) => {
      if (err) return;
      // 모달 환불 요약 채우기
      openModal('modal-refund');
    });
  }

  function approve(id) {
    const reason = document.querySelector('#refund-reason')?.value;
    _ajax('POST', `/api/admin/refunds/${id}/approve`, { reason }, (err) => {
      if (err) { alert('환불 처리 실패'); return; }
      closeModal('modal-refund');
      load();
    });
  }

  function renderTable(list) {
    const tbody = document.getElementById('tbody-refunds');
    if (!tbody) return;
    const isComplete = s => s === 'DONE';
    tbody.innerHTML = list.map(r => `
      <tr>
        <td class="fw700">${r.reservationId}</td>
        <td>${r.guestName}</td>
        <td>${r.roomNo}</td>
        <td>${r.cancelDate}</td>
        <td>₩${Number(r.paidAmount).toLocaleString()}</td>
        <td style="color:var(${isComplete(r.status) ? '--c-green' : '--c-red'});font-weight:700">
          ₩${Number(r.refundAmount).toLocaleString()}
        </td>
        <td><span class="badge ${isComplete(r.status) ? 'badge-green' : 'badge-yellow'}">${isComplete(r.status) ? '완료' : '대기'}</span></td>
        <td>${isComplete(r.status)
          ? `<button class="btn btn-ghost btn-xs">내역</button>`
          : `<button class="btn btn-success btn-xs" onclick="refund.openRefundModal('${r.id}')">처리</button>`
        }</td>
      </tr>`).join('');
  }

  return { load, openRefundModal, approve };
})();


/* ══════════════════════════════════════════════════════
   stock.js
══════════════════════════════════════════════════════ */
const stock = (() => {
  function load(filter) {
    _ajax('GET', `/admin/stock/list`, {}, (err, data) => {
      if (err) return;
      renderList(data);
    });
  }
  function search() {
    const keyword = document.querySelector('#search-keyword')?.value.trim();
    const status = document.querySelector('#search-status')?.value;
    console.log(keyword)
    console.log(status)

    const params = new URLSearchParams();

    if (keyword) params.append("keyword", keyword);

    const statusMap = {
      DANGER: "Warning",
      WARNING: "Shortage",
      NORMAL: "Clear"
    };

    if (status) params.append("status", statusMap[status]);
    console.log(params.toString());

    _ajax('GET', `/admin/stock/search?${params.toString()}`, {}, (err, data) => {
      if (err) {
        console.log(err)
        return;
      }
      renderList(data);
    });
  }

  function openEdit(id, name, qty, min, loc) {
    document.getElementById('inv-edit-id').value = id || 0;
    document.getElementById('inv-edit-title').textContent = `재고 수정 - ${name || ''}`;
    document.getElementById('inv-edit-qty').value = qty || 0;
    document.getElementById('inv-edit-min').value = min || 0;
    document.getElementById('inv-edit-loc').value = loc || '';

    openModal('modal-inv-edit');
  }

  function register() {
    const payload = {
      stockName   : document.querySelector('#inv-name')?.value,
      stockCount  : document.querySelector('#inv-qty')?.value,
      minStock    : document.querySelector('#inv-min')?.value,
      location    : document.querySelector('#inv-loc')?.value,
    };
    console.log(payload);
    _ajax('POST', '/admin/stock', payload, (err) => {
      if (err) { alert('등록 실패'); return; }
      document.querySelector('#inv-name').value = '';
      document.querySelector('#inv-qty').value  = '';
      document.querySelector('#inv-min').value  = '';
      document.querySelector('#inv-loc').value  = '';
      alert("등록 성공");
      load();
    });
  }

  function update() {
    const id = document.querySelector('#inv-edit-id')?.value;

    if (!id) {
      alert("잘못된 접근입니다. (ID 없음)");
      return;
    }
    const payload = {
      stockCount  : document.querySelector('#inv-edit-qty')?.value,
      minStock    : document.querySelector('#inv-edit-min')?.value,
      location    : document.querySelector('#inv-edit-loc')?.value,
    };
    console.log(payload);
    _ajax('PUT', `/admin/stock/${id}`, payload, (err) => {
      if (err) { alert('수정 실패'); return; }
      closeModal('modal-inv-edit');
      load();
    });
  }

  function renderList(list) {
    const container = document.getElementById('inv-list');
    if (!container) return;
    container.innerHTML = list.map(item => {
      const pct = Math.min(100, Math.round(item.stockCount / item.minStock * 100));
      const { color, badge, badgeCls } =
        item.stockCount < item.minStock * 0.5  ? { color: 'var(--c-red)',    badge: '부족', badgeCls: 'badge-red' } :
        item.stockCount < item.minStock        ? { color: 'var(--c-yellow)', badge: '경고', badgeCls: 'badge-yellow' } :
                                        { color: 'var(--c-green)',  badge: '정상', badgeCls: 'badge-green' };
      return `
        <div class="inv-item">
          <div class="inv-ico">📦</div>
          <div class="inv-info">
            <div class="inv-name">${item.stockName}</div>
            <div class="inv-loc">${item.location}</div>
          </div>
          <div class="inv-bar-col">
            <div class="inv-bar-labels"><span>${item.stockCount}개</span><span>최소 ${item.minStock}개</span></div>
            <div class="inv-bar-bg">
              <div class="inv-bar-fill" style="width:${pct}%;background:${color}"></div>
            </div>
          </div>
          <div class="inv-qty" style="color:${color}">
            ${item.stockCount} / ${item.minStock}<br>
            <span class="badge ${badgeCls}">${badge}</span>
          </div>
          <div class="inv-actions">
            <button class="btn btn-ghost btn-sm" onclick="openModal('modal-inv-edit');/* TODO: fill id=${item.id} */">수정</button>
          </div>
        </div>`;
    }).join('');
  }

  function openEditFromBtn(btn) {
    const id = btn.dataset.id;
    const name = btn.dataset.name;
    const qty = btn.dataset.qty;
    const min = btn.dataset.min;

    openEdit(id, name, qty, min);
  }

  return { load, register, update, search, openEditFromBtn };
})();


/* ══════════════════════════════════════════════════════
   policy.js
══════════════════════════════════════════════════════ */
const policy = (() => {
  function switchTab(el, targetId) {
    document.querySelectorAll('#policy-tab-bar .tab-item').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    ['policy-season','policy-room','policy-option'].forEach(id => {
      document.getElementById(id).style.display = id === targetId ? '' : 'none';
    });
  }

  function saveSeason() {
    const payload = {
      name    : document.querySelector('#season-name')?.value,
      period  : document.querySelector('#season-period')?.value,
      extra   : document.querySelector('#season-extra')?.value,
      roomType: document.querySelector('#season-room-type')?.value,
    };
    _ajax('POST', '/api/admin/policy/seasons', payload, (err) => {
      if (err) { alert('저장 실패'); return; }
      alert('시즌 정책이 저장되었습니다.');
    });
  }

  function saveWeekday() {
    const rates = {};
    document.querySelectorAll('.wd-cell').forEach(cell => {
      rates[cell.dataset.day] = cell.querySelector('.wd-inp')?.value;
    });
    _ajax('POST', '/api/admin/policy/weekday', { rates }, (err) => {
      if (err) { alert('저장 실패'); return; }
      alert('요일 정책이 저장되었습니다.');
    });
  }

  return { switchTab, saveSeason, saveWeekday };
})();


/* ══════════════════════════════════════════════════════
   statistic.js
══════════════════════════════════════════════════════ */
const statistic = (() => {
  function switchTab(el, targetId) {
    document.querySelectorAll('#stats-tab-bar .tab-item').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    ['stats-revenue','stats-occupancy','stats-options'].forEach(id => {
      document.getElementById(id).style.display = id === targetId ? '' : 'none';
    });
  }

  function load() {
    const startDate = document.querySelector('#stats-start')?.value;
    const endDate   = document.querySelector('#stats-end')?.value;
    const unit      = document.querySelector('#stats-unit')?.value;

    _ajax('GET', '/api/admin/statistic', { startDate, endDate, unit }, (err, data) => {
      if (err) return;
      // _renderSummary(data);
      // _renderRevenueChart(data.revenueChart);
    });
  }

  function downloadExcel() {
    const startDate = document.querySelector('#stats-start')?.value;
    const endDate   = document.querySelector('#stats-end')?.value;
    window.location.href = `/api/admin/statistic/excel?startDate=${startDate}&endDate=${endDate}`;
  }

  return { switchTab, load, downloadExcel };
})();


/* ══════════════════════════════════════════════════════
   accounts.js
══════════════════════════════════════════════════════ */
const accounts = (() => {

  function register() {
    const payload = {
      username: document.querySelector('#reg-username')?.value,
      email   : document.querySelector('#reg-email')?.value,
      phone   : document.querySelector('#reg-phone')?.value,
      role    : document.querySelector('input[name="reg-role"]:checked')?.value,
    };
    _ajax('POST', '/api/admin/accounts', payload, (err) => {
      if (err) { alert('등록 실패'); return; }
      closeModal('modal-acct-reg');
      openModal('modal-acct-reg-done');
      location.reload(); // 또는 renderAccountTable 재호출
    });
  }

  function update(id) {
    const payload = {
      email : document.querySelector('#edit-email')?.value,
      phone : document.querySelector('#edit-phone')?.value,
      status: document.querySelector('#edit-status')?.value,
      role  : document.querySelector('input[name="edit-role"]:checked')?.value,
    };
    _ajax('PUT', `/api/admin/accounts/${id}`, payload, (err) => {
      if (err) { alert('수정 실패'); return; }
      closeModal('modal-acct-edit');
      location.reload();
    });
  }

  function updatePermission(id, permType) {
    _ajax('PATCH', `/api/admin/accounts/${id}/permission`, { permType }, (err) => {
      if (err) { alert('권한 변경 실패'); return; }
    });
  }

  return { register, update, updatePermission };
})();

function renderAccountTable(list) { /* TODO: tbody-accounts 렌더 */ }
