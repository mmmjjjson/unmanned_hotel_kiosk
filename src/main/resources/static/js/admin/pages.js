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

    return {load};
})();

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('page-dashboard')) dashboard.load();
});


/* ══════════════════════════════════════════════════════
   reservation.js
══════════════════════════════════════════════════════ */
const reservation = (() => {

    const STATUS_BADGE = {
        CONFIRMED: 'badge-green',
        CHECKIN: 'badge-blue',
        CHECKOUT: 'badge-orange',
        CANCELLED: 'badge-red',
        PENDING: 'badge-yellow',
    };
    const STATUS_LABEL = {
        CONFIRMED: '확정',
        CHECKIN: '체크인',
        CHECKOUT: '체크아웃',
        CANCELLED: '취소',
        PENDING: '대기',
    };

    /** 예약 목록 조회 */
    function search() {
        const keyword = document.querySelector('#res-keyword')?.value.trim();
        const date = document.querySelector('#res-date')?.value;
        const status = document.querySelector('#res-status')?.value;
        _ajax('GET', '/api/admin/reservations', {keyword, date, status}, (err, data) => {
            if (err) return;
            renderTable(data?.list ?? []);
        });
    }

    /** 예약 상세 로드 → 모달 */
    function loadDetail(id) {
        _ajax('GET', `/api/admin/reservations/${id}`, {}, (err, data) => {
            if (err) return;
            // _fillDetailModal(data);
            openModal('modal-res-detail');
        });
    }

    /** 저장 */
    function save(id) {
        const payload = {
            checkIn: document.querySelector('#res-edit-checkin')?.value,
            checkOut: document.querySelector('#res-edit-checkout')?.value,
            roomId: document.querySelector('#res-edit-room')?.value,
            memo: document.querySelector('#res-edit-memo')?.value,
        };
        _ajax('PUT', `/api/admin/reservations/${id}`, payload, (err) => {
            if (err) {
                alert('저장 실패');
                return;
            }
            closeModal('modal-res-detail');
            search();
        });
    }

    /** 상태 변경 */
    function changeStatus(id, status) {
        _ajax('PATCH', `/api/admin/reservations/${id}/status`, {status}, (err) => {
            if (err) {
                alert('상태 변경 실패');
                return;
            }
            search();
        });
    }

    function renderTable(list) {
        const tbody = document.getElementById('tbody-reservations');
        if (!tbody) return;
        tbody.innerHTML = list.map(r => `
      <tr onclick="selectRow(this)">
        <td class="fw700">${r.id}</td>
        <td>${r.guestName}</td>
        <td>${r.roomNo}</td>
        <td>${r.checkIn}</td>
        <td>${r.checkOut}</td>
        <td><span class="badge ${STATUS_BADGE[r.status] || 'badge-gray'}">${STATUS_LABEL[r.status] || r.status}</span></td>
        <td>
          <button class="btn btn-ghost btn-xs"
            onclick="reservation.loadDetail('${r.id}');event.stopPropagation()">상세</button>
        </td>
      </tr>`).join('');
    }

    return {search, loadDetail, save, changeStatus};
})();


/* ══════════════════════════════════════════════════════
   room.js
══════════════════════════════════════════════════════ */
const room = (() => {

    const CHIP = {
        CHECKIN: ['chip-checkin', '체크인', 'checkin'],
        CHECKOUT: ['chip-checkout', '체크아웃대기', 'checkout'],
        CLEANING: ['chip-cleaning', '청소중', 'cleaning'],
        INSPECT: ['chip-inspect', '점검중', 'inspect'],
        EMPTY: ['chip-empty', '공실', ''],
    };

    function switchFloor(btn) {
        document.querySelectorAll('.floor-tab').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        const floor = btn.dataset.floor;
        _ajax('GET', '/api/admin/rooms', {floor}, (err, data) => {
            if (err) return;
            renderGrid(data?.rooms ?? []);
        });
    }

    function renderGrid(list) {
        const grid = document.getElementById('room-grid');
        if (!grid) return;
        grid.innerHTML = list.map(r => {
            const [chipCls, chipLabel, cardCls] = CHIP[r.status] || CHIP.EMPTY;
            return `
        <div class="room-card ${cardCls}" onclick="room.openDetail('${r.id}')">
          <div class="room-num">${r.roomNo}</div>
          <div class="room-type">${r.name}</div>
          <div class="room-price">인원 ${r.maxPeople}명 · ₩${Number(r.price).toLocaleString()}</div>
          <div class="room-status"><span class="room-chip ${chipCls}">${chipLabel}</span></div>
        </div>`;
        }).join('');
    }

    function openDetail(id) {
        _ajax('GET', `/api/admin/rooms/${id}`, {}, (err, data) => {
            if (err) return;
            // 모달 필드 채우기
            openModal('modal-room-detail');
        });
    }

    function register() {
        const payload = {
            roomNo: document.querySelector('#reg-room-no')?.value,
            name: document.querySelector('#reg-room-name')?.value,
            type: document.querySelector('#reg-room-type')?.value,
            view: document.querySelector('#reg-room-view')?.value,
            price: document.querySelector('#reg-room-price')?.value,
            maxPeople: document.querySelector('#reg-room-people')?.value,
            bed: document.querySelector('#reg-room-bed')?.value,
            area: document.querySelector('#reg-room-area')?.value,
            status: document.querySelector('#reg-room-status')?.value,
        };
        _ajax('POST', '/api/admin/rooms', payload, (err) => {
            if (err) {
                alert('등록 실패');
                return;
            }
            closeModal('modal-room-reg');
            openModal('modal-room-reg-done');
        });
    }

    function remove(id) {
        _ajax('DELETE', `/api/admin/rooms/${id}`, {}, (err, data) => {
            if (err?.status === 409) {
                openModal('modal-room-delete-check');
                return;
            }
            if (err) {
                alert('삭제 실패');
                return;
            }
            closeModal('modal-room-detail');
        });
    }

    return {switchFloor, renderGrid, openDetail, register, remove};
})();


/* ══════════════════════════════════════════════════════
   customer.js
══════════════════════════════════════════════════════ */
const customer = (() => {
    function search() {
        const keyword = document.querySelector('#cust-keyword')?.value.trim();
        _ajax('GET', '/api/admin/customers', {keyword}, (err, data) => {
            if (err) return;
            renderList(data?.list ?? []);
        });
    }

    function loadDetail(id) {
        _ajax('GET', `/api/admin/customers/${id}`, {}, (err, data) => {
            if (err) return;
            const set = (sel, val) => {
                const el = document.querySelector(sel);
                if (el) el.textContent = val ?? '-';
            };
            set('#cust-name', data.name);
            set('#cust-phone', data.phone);
            set('#cust-birth', data.birthdate);
            set('#cust-cnt', data.reservationCount + '회');
            set('#cust-pay', '₩' + Number(data.totalPayment).toLocaleString());
            set('#cust-point', data.point + ' pt');
            set('#cust-visit', data.lastVisit);
        });
    }

    function renderList(list) {
        const tbody = document.getElementById('tbody-customers');
        if (!tbody) return;
        tbody.innerHTML = list.map(c => `
      <tr onclick="selectRow(this);customer.loadDetail('${c.id}')">
        <td>${c.name}</td>
        <td>${c.phone}</td>
        <td>${c.reservationCount}회</td>
      </tr>`).join('');
    }

    return {search, loadDetail};
})();


/* ══════════════════════════════════════════════════════
   refund.js
══════════════════════════════════════════════════════ */
const refund = (() => {
    function load(status) {
        _ajax('GET', '/api/admin/refunds', {status}, (err, data) => {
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
        _ajax('POST', `/api/admin/refunds/${id}/approve`, {reason}, (err) => {
            if (err) {
                alert('환불 처리 실패');
                return;
            }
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

    return {load, openRefundModal, approve};
})();


/* ══════════════════════════════════════════════════════
   stock.js
══════════════════════════════════════════════════════ */
const stock = (() => {
    function load(filter) {
        _ajax('GET', '/api/admin/stock', {filter}, (err, data) => {
            if (err) return;
            renderList(data?.list ?? []);
        });
    }

    function register() {
        const payload = {
            name: document.querySelector('#inv-name')?.value,
            qty: document.querySelector('#inv-qty')?.value,
            minQty: document.querySelector('#inv-min')?.value,
            location: document.querySelector('#inv-loc')?.value,
        };
        _ajax('POST', '/api/admin/stock', payload, (err) => {
            if (err) {
                alert('등록 실패');
                return;
            }
            document.querySelector('#inv-name').value = '';
            document.querySelector('#inv-qty').value = '';
            document.querySelector('#inv-min').value = '';
            document.querySelector('#inv-loc').value = '';
            load();
        });
    }

    function update(id) {
        const payload = {
            qty: document.querySelector('#inv-edit-qty')?.value,
            minQty: document.querySelector('#inv-edit-min')?.value,
            location: document.querySelector('#inv-edit-loc')?.value,
        };
        _ajax('PUT', `/api/admin/stock/${id}`, payload, (err) => {
            if (err) {
                alert('수정 실패');
                return;
            }
            closeModal('modal-inv-edit');
            load();
        });
    }

    function renderList(list) {
        const container = document.getElementById('inv-list');
        if (!container) return;
        container.innerHTML = list.map(item => {
            const pct = Math.min(100, Math.round(item.qty / item.minQty * 100));
            const {color, badge, badgeCls} =
                item.qty < item.minQty * 0.5 ? {color: 'var(--c-red)', badge: '부족', badgeCls: 'badge-red'} :
                    item.qty < item.minQty ? {color: 'var(--c-yellow)', badge: '경고', badgeCls: 'badge-yellow'} :
                        {color: 'var(--c-green)', badge: '정상', badgeCls: 'badge-green'};
            return `
        <div class="inv-item">
          <div class="inv-ico">📦</div>
          <div class="inv-info">
            <div class="inv-name">${item.name}</div>
            <div class="inv-loc">${item.location}</div>
          </div>
          <div class="inv-bar-col">
            <div class="inv-bar-labels"><span>${item.qty}개</span><span>최소 ${item.minQty}개</span></div>
            <div class="inv-bar-bg">
              <div class="inv-bar-fill" style="width:${pct}%;background:${color}"></div>
            </div>
          </div>
          <div class="inv-qty" style="color:${color}">
            ${item.qty} / ${item.minQty}<br>
            <span class="badge ${badgeCls}" style="font-size:10px">${badge}</span>
          </div>
          <div class="inv-actions">
            <button class="btn btn-ghost btn-sm" onclick="openModal('modal-inv-edit');/* TODO: fill id=${item.id} */">수정</button>
          </div>
        </div>`;
        }).join('');
    }

    return {load, register, update};
})();


/* ══════════════════════════════════════════════════════
   policy.js
══════════════════════════════════════════════════════ */
const policy = (() => {

    function switchTab(el, targetId) {
        document.querySelectorAll('#policy-tab-bar .tab-item')
            .forEach(t => t.classList.remove('active'));

        el.classList.add('active');

        ['policy-season', 'policy-room', 'policy-option']
            .forEach(id => {
                document.getElementById(id).style.display =
                    (id === targetId ? '' : 'none');
            });
    }

    /* 시즌 데이터 추출 */
    function getSeasonData() {

        const name = document.querySelector('#season-name');
        const start = document.querySelector('#season-start');
        const end = document.querySelector('#season-end');
        const extra = document.querySelector('#season-extra');

        let rateValue = parseFloat(
            extra.value.replace('%', '').replace('+', '')
        );

        /* 필수값 검증 */
        if (!name.value) {
            alert('시즌명을 입력하세요.');
            name.focus();
            return null;
        }

        if (!start.value) {
            alert('시작일을 선택하세요.');
            start.focus();
            return null;
        }

        if (!end.value) {
            alert('종료일을 선택하세요.');
            end.focus();
            return null;
        }

        if (isNaN(rateValue)) {
            alert('추가 요금을 숫자로 입력하세요.');
            extra.focus();
            return null;
        }

        if (start.value > end.value) {
            alert('종료일은 시작일보다 이후여야 합니다.');
            return null;
        }

        return {
            policyName: name.value,
            repeatType: 'Season',
            startDate: start.value,
            endDate: end.value,
            discountRate: rateValue
        };
    }

    /* 시즌 등록 */
    function addSeason() {
        const name = document.getElementById('season-name');
        const repeatType = document.getElementById('season-repeat-type');
        const start = document.getElementById('season-start');
        const end = document.getElementById('season-end');
        const rate = document.getElementById('season-extra');

        const data = {
            policyName: name.value,
            repeatType: repeatType.value,
            startDate: start.value,
            endDate: end.value,
            discountRate: parseFloat(rate.value || 0)
        };

        axios.post('/admin/policy/season', data)
            .then(() => location.reload())
            .catch(err => console.error(err));
    }

    /* 시즌 수정 */
    function updateSeason(policyId) {
        const name = document.getElementById('season-name');
        const repeatType = document.getElementById('season-repeat-type');
        const start = document.getElementById('season-start');
        const end = document.getElementById('season-end');
        const rate = document.getElementById('season-extra');

        const data = {
            policyId: policyId,
            policyName: name.value,
            repeatType: repeatType.value,
            startDate: start.value,
            endDate: end.value,
            discountRate: parseFloat(rate.value || 0)
        };

        axios.put('/admin/policy/season', data)
            .then(() => location.reload())
            .catch(err => console.error(err));
    }

    /* 요일 수정만 */
    function updateWeekly() {

        const list = [];

        let hasError = false;

        document.querySelectorAll('.wd-cell').forEach(cell => {

            const input = cell.querySelector('.wd-inp');
            const day = cell.dataset.day;

            let value = input.value.trim();

            // 기본 → 0
            if (value === '기본') {
                value = 0;
            } else {
                value = parseFloat(value.replace('%', '').replace('+', ''));
            }

            if (isNaN(value)) {
                alert(day + '요일 값을 확인하세요.');
                input.focus();
                hasError = true;
                return;
            }

            list.push({
                policyName: day,
                repeatType: 'Weekly',
                discountRate: value
            });
        });

        if (hasError) return;

        _ajax('PUT', '/admin/policy/weekly', list, (err) => {
            if (err) {
                alert('저장 실패');
                return;
            }

            alert('요일 정책 저장 완료');
            location.reload();
        });
    }

    /* 선택 */
    function selectSeason(id, name, startDate, endDate, extra) {

        document.querySelector('#season-id').value = id;
        document.querySelector('#season-name').value = name;
        document.querySelector('#season-start').value = startDate;
        document.querySelector('#season-end').value = endDate;

        document.querySelector('#season-extra').value =
            (extra > 0 ? '+' + extra : extra);
    }

    function selectSeasonFromRow(row) {
        document.getElementById('season-id').value = row.dataset.id;
        document.getElementById('season-name').value = row.dataset.name;
        document.getElementById('season-repeat-type').value = row.dataset.repeat;
        document.getElementById('season-start').value = row.dataset.start;
        document.getElementById('season-end').value = row.dataset.end;
        document.getElementById('season-extra').value = row.dataset.rate;
    }

    /* card 초기화 */
    function resetForm() {
        document.querySelector('#season-id').value = '';
        document.querySelector('#season-name').value = '';
        document.querySelector('#season-start').value = '';
        document.querySelector('#season-end').value = '';
        document.querySelector('#season-extra').value = '';
    }

    return {
        switchTab,
        addSeason,
        updateSeason,
        updateWeekly,
        selectSeason,
        selectSeasonFromRow,
        resetForm
    };

})();


/* ══════════════════════════════════════════════════════
   statistic.js
══════════════════════════════════════════════════════ */
const statistic = (() => {
    function switchTab(el, targetId) {
        document.querySelectorAll('#stats-tab-bar .tab-item').forEach(t => t.classList.remove('active'));
        el.classList.add('active');
        ['stats-revenue', 'stats-occupancy', 'stats-options'].forEach(id => {
            document.getElementById(id).style.display = id === targetId ? '' : 'none';
        });
    }

    function load() {
        const startDate = document.querySelector('#stats-start')?.value;
        const endDate = document.querySelector('#stats-end')?.value;
        const unit = document.querySelector('#stats-unit')?.value;

        _ajax('GET', '/api/admin/statistic', {startDate, endDate, unit}, (err, data) => {
            if (err) return;
            // _renderSummary(data);
            // _renderRevenueChart(data.revenueChart);
        });
    }

    function downloadExcel() {
        const startDate = document.querySelector('#stats-start')?.value;
        const endDate = document.querySelector('#stats-end')?.value;
        window.location.href = `/api/admin/statistic/excel?startDate=${startDate}&endDate=${endDate}`;
    }

    return {switchTab, load, downloadExcel};
})();


/* ══════════════════════════════════════════════════════
   accounts.js
══════════════════════════════════════════════════════ */
const accounts = (() => {

    function register() {
        const payload = {
            username: document.querySelector('#reg-username')?.value,
            email: document.querySelector('#reg-email')?.value,
            phone: document.querySelector('#reg-phone')?.value,
            role: document.querySelector('input[name="reg-role"]:checked')?.value,
        };
        _ajax('POST', '/api/admin/accounts', payload, (err) => {
            if (err) {
                alert('등록 실패');
                return;
            }
            closeModal('modal-acct-reg');
            openModal('modal-acct-reg-done');
            location.reload(); // 또는 renderAccountTable 재호출
        });
    }

    function update(id) {
        const payload = {
            email: document.querySelector('#edit-email')?.value,
            phone: document.querySelector('#edit-phone')?.value,
            status: document.querySelector('#edit-status')?.value,
            role: document.querySelector('input[name="edit-role"]:checked')?.value,
        };
        _ajax('PUT', `/api/admin/accounts/${id}`, payload, (err) => {
            if (err) {
                alert('수정 실패');
                return;
            }
            closeModal('modal-acct-edit');
            location.reload();
        });
    }

    function updatePermission(id, permType) {
        _ajax('PATCH', `/api/admin/accounts/${id}/permission`, {permType}, (err) => {
            if (err) {
                alert('권한 변경 실패');

            }
        });
    }

    return {register, update, updatePermission};
})();

function renderAccountTable(list) { /* TODO: tbody-accounts 렌더 */
}
