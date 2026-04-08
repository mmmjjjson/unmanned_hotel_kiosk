/* ══════════════════════════════════════════════════════
   dashboard.js
══════════════════════════════════════════════════════ */
const dashboard = (() => {
    function load() {
        _ajax('GET', '/api/admin/dashboard/kpi', {}, (err, data) => {
            if (err || !data) {
                // document.querySelector('.kpi-total-rooms').textContent   = data.totalRooms;
                // document.querySelector('.kpi-current-guests').textContent = data.currentGuests;
                // document.querySelector('.kpi-today-checkin').textContent  = data.todayCheckIn;
                // document.querySelector('.kpi-stock-alert').textContent    = data.stockAlert;

            }
        });
        _ajax('GET', '/api/admin/dashboard/stock/alerts', {}, (err, data) => {
            if (err || !data) {
                // renderAlertList(data.list);

            }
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

    const STATUS_MAP = {
        Reserved: {label: '대기', class: 'badge-yellow'},
        In: {label: '체크인', class: 'badge-blue'},
        Out: {label: '체크아웃', class: 'badge-orange'},
        Cancelled: {label: '취소', class: 'badge-red'}
    };

    /** 예약 목록 조회 */
    function search() {
        const keyword = document.querySelector('#res-keyword')?.value.trim();
        const date = document.querySelector('#res-date')?.value;
        const status = document.querySelector('#res-status')?.value;
        console.log(keyword, date, status)
        if (!keyword && !date && !status) {
            showAlertModal("검색어를 입력하세요");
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
            checkinDate: document.querySelector('#res-edit-checkin')?.value,
            checkoutDate: document.querySelector('#res-edit-checkout')?.value,
            roomNo: Number(document.querySelector('#res-edit-room')?.value),
            memo: document.querySelector('#res-edit-memo')?.value,
        };
        _ajax('PUT', `/admin/reservation/${id}`, payload, (err) => {
            if (err) {
                showAlertModal('저장을 실패하였습니다');
                return;
            }
            closeModal('modal-res-detail');
            loadReservations();
        });
    }

    /** 상태 변경 */
    function changeStatus(id, status) {
        console.log("id: " + id)

        _ajax('PUT', `/admin/reservation/${id}/status`, {status}, (err) => {
            if (err) {
                showAlertModal('상태 변경을 실패하셨습니다');
                return;
            }
            showAlertModal(status + '으로 변경되었습니다')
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

    return {search, loadDetail, save, changeStatus};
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
        _ajax('GET', `/admin/room/${floor}`, {floor}, (err, data) => {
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

    function openDetail(id, no) {
        console.log(id);
        console.log(no);
        _ajax('GET', `/admin/room/${id}/${no}`, {}, (err, data) => {
            if (err) return;

            console.log(id)
            console.log(no)
            currentRoomId = no;
            console.log(data.currentStatus);

            document.getElementById('rd-no').textContent = data.roomNo;
            document.getElementById('rd-name').value = data.roomName;
            document.getElementById('rd-type').value = data.roomType;
            document.getElementById('rd-view').value = data.roomView;
            document.getElementById('rd-price').value = data.basePrice;
            document.getElementById('rd-people').value = data.maxPeople;
            document.getElementById('rd-bed').value = data.bedType;
            document.getElementById('rd-area').value = data.area;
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
        const status = document.querySelector('#room-type-filter')?.value;
        const floor = getCurrentFloor();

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
            roomNo: document.querySelector('#reg-room-no')?.value,
            roomName: document.querySelector('#reg-room-name')?.value,
            roomType: document.querySelector('#reg-room-type')?.value,
            roomView: document.querySelector('#reg-room-view')?.value,
            basePrice: document.querySelector('#reg-room-price')?.value,
            maxPeople: document.querySelector('#reg-room-people')?.value,
            bedType: document.querySelector('#reg-room-bed')?.value,
            area: document.querySelector('#reg-room-area')?.value,
            currentStatus: document.querySelector('#reg-room-status')?.value,
        };
        _ajax('POST', '/admin/room', payload, (err) => {
            if (err) {
                showAlertModal('등록을 실패하였습니다');
                return;
            }
            closeModal('modal-room-reg');
            openModal('modal-room-reg-done');
            showAlertModal("등록을 성공하였습니다");
            const floor = getCurrentFloor();
            load(floor);
        });
    }

    function modify() {
        const payload = {
            roomNo: currentRoomId,
            roomName: document.getElementById('rd-name').value,
            roomType: document.getElementById('rd-type').value,
            roomView: document.getElementById('rd-view').value,
            basePrice: document.getElementById('rd-price').value,
            maxPeople: document.getElementById('rd-people').value,
            bedType: document.getElementById('rd-bed').value,
            area: document.getElementById('rd-area').value,
            currentStatus: document.getElementById('rd-status').value
        };

        const floor = getCurrentFloor(); // 현재 층 필요

        console.log(floor)
        console.log("수정 payload:", payload);
        console.log(floor, currentRoomId)
        _ajax('PUT', `/admin/room/${floor}/${currentRoomId}`, payload, (err) => {
            if (err) {
                showAlertModal('수정을 실패하였습니다');
                return;
            }

            showAlertModal('수정을 성공하였습니다');

            closeModal('modal-room-detail');

            // 새로고침
            load(floor);
        });
    }

    function remove(id) {
        if (id == null) {
            showAlertModal("삭제할 객실 ID가 없습니다.");
            return;
        }
        console.log(id);
        _ajax('DELETE', `/admin/room/${id}`, {}, (err, data) => {
            if (err?.status === 409) {
                openModal('modal-room-delete-check');
                return;
            }
            if (err) {
                showAlertModal('삭제를 실패하였습니다');
                return;
            }
            console.log(id);
            console.log(data);
            showAlertModal("삭제를 성공하였습니다")
            closeModal('modal-room-detail');
            const floor = getCurrentFloor();
            load(floor);
        });
    }

    return {switchFloor, search, modify, openDetail, register, remove};
})();


/* ══════════════════════════════════════════════════════
   customer.js
══════════════════════════════════════════════════════ */
const customer = (() => {
    function search() {
        const keyword = document.querySelector('#cust-keyword')?.value.trim();
        console.log(keyword)
        if (!keyword) {
            showAlertModal("검색어를 입력하세요");
            return;
        }
        _ajax('GET', `/admin/customer/search?keyword=${encodeURIComponent(keyword)}`, {keyword}, (err, data) => {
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
            set('#cust-name', data.memberName);
            console.log(data.memberName)
            set('#cust-phone', data.memberPhone);
            console.log(data.memberPhone)
            set('#cust-birth', data.memberBirth);
            console.log(data.memberBirth)
            set('#cust-cnt', data.reservationCount + '회');
            console.log(data.reservationCount)
            set('#cust-pay', '₩' + Number(data.totalPayment).toLocaleString());
            set('#cust-point', data.memberPoint + ' pt');
            console.log(data.memberPoint)
            set('#cust-visit', data.lastVisit);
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
                showAlertModal('환불 처리를 실패하였습니다');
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
            stockName: document.querySelector('#inv-name')?.value,
            stockCount: document.querySelector('#inv-qty')?.value,
            minStock: document.querySelector('#inv-min')?.value,
            location: document.querySelector('#inv-loc')?.value,
        };
        console.log(payload);
        _ajax('POST', '/admin/stock', payload, (err) => {
            if (err) {
                showAlertModal('등록을 실패하였습니다');
                return;
            }
            document.querySelector('#inv-name').value = '';
            document.querySelector('#inv-qty').value = '';
            document.querySelector('#inv-min').value = '';
            document.querySelector('#inv-loc').value = '';
            showAlertModal("등록을 성공하였습니다");
            load();
        });
    }

    function update() {
        const id = document.querySelector('#inv-edit-id')?.value;

        if (!id) {
            showAlertModal("잘못된 접근입니다. (ID 없음)");
            return;
        }
        const payload = {
            stockCount: document.querySelector('#inv-edit-qty')?.value,
            minStock: document.querySelector('#inv-edit-min')?.value,
            location: document.querySelector('#inv-edit-loc')?.value,
        };
        console.log(payload);
        _ajax('PUT', `/admin/stock/${id}`, payload, (err) => {
            if (err) {
                showAlertModal('수정을 실패하였습니다');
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
            const pct = Math.min(100, Math.round(item.stockCount / item.minStock * 100));
            const {color, badge, badgeCls} =
                item.stockCount < item.minStock * 0.5 ? {color: 'var(--c-red)', badge: '부족', badgeCls: 'badge-red'} :
                    item.stockCount < item.minStock ? {
                            color: 'var(--c-yellow)',
                            badge: '경고',
                            badgeCls: 'badge-yellow'
                        } :
                        {color: 'var(--c-green)', badge: '정상', badgeCls: 'badge-green'};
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

    return {load, register, update, search, openEditFromBtn};
})();


/* ══════════════════════════════════════════════════════
   policy.js
══════════════════════════════════════════════════════ */
const policy = (() => {

    /* 정책 탭 이동 */
    function switchTab(el, targetId) {
        document.querySelectorAll('#policy-tab-bar .tab-item')
            .forEach(t => t.classList.remove('active'));

        el.classList.add('active');

        ['policy-season', 'policy-option']
            .forEach(id => {
                document.getElementById(id).style.display = (id === targetId ? '' : 'none');
            });

        if (targetId === 'policy-season') {
            resetForm();
            loadSeasonList();
        }
    }

    function loadSeasonList() {
        axios.get('/admin/policy/season')
            .then(res => renderSeasonTable(res.data))
            .catch(handleError);
    }

    function renderSeasonTable(list) {
        const tbody = document.querySelector('#tbody-season');
        if (!tbody) return;

        tbody.innerHTML = list.map(item => `
        <tr onclick="policy.selectSeasonFromRow(this)"
            data-id="${item.policyId}"
            data-name="${item.policyName}"
            data-repeat="${item.repeatType}"
            data-start="${item.startDate}"
            data-end="${item.endDate}"
            data-rate="${item.discountRate}">
            
            <td>${item.policyName}</td>
            <td>${
                item.repeatType === 'Monthly' ? '월별' :
                item.repeatType === 'Weekly' ? '주별' :
                item.repeatType === 'None' ? '-' :
                item.repeatType
            }</td>
            <td>${item.startDate} ~ ${item.endDate}</td>
            <td>${item.discountRate > 0 ? '+' : ''}${item.discountRate}%</td>
        </tr>
    `).join('');
    }

    let isEditMode = false;  // false = 등록 / true = 수정

    /* '등록', '저장' 버튼 제어 */
    function toggleButtons() {
        const addBtn = document.getElementById('btn-add');
        const saveBtn = document.getElementById('btn-save');
        addBtn.style.display = isEditMode ? 'none' : '';
        saveBtn.style.display = '';
    }

    /* 시즌 데이터 추출 */
    function getSeasonData() {

        const name = document.querySelector('#season-name');
        const repeatType = document.querySelector('#season-repeat-type');
        const start = document.querySelector('#season-start');
        const end = document.querySelector('#season-end');
        const extra = document.querySelector('#season-extra');
        const rateValue = parseFloat(extra.value.replace('%', '').replace('+', ''));

        /* 필수값 검증 */
        if (!name.value) {
            showAlertModal('시즌명을 입력하세요.');
            name.focus();
            return null;
        }
        if (!repeatType.value) {
            showAlertModal('반복 주기를 선택하세요.');
            repeatType.focus();
            return null;
        }
        if (!start.value) {
            showAlertModal('시작일을 선택하세요.');
            start.focus();
            return null;
        }
        if (!end.value) {
            showAlertModal('종료일을 선택하세요.');
            end.focus();
            return null;
        }
        if (isNaN(rateValue)) {
            showAlertModal('요금을 숫자로 입력하세요.');
            extra.focus();
            return null;
        }
        if (start.value > end.value) {
            showAlertModal('종료일은 시작일보다 이후여야 합니다.');
            return null;
        }

        return {
            policyName: name.value,
            repeatType: repeatType.value,
            startDate: start.value,
            endDate: end.value,
            discountRate: rateValue
        };
    }

    /* 시즌 등록 */
    function addSeason() {
        if (isEditMode) {
            showAlertModal('신규 등록은 초기화 후 사용하세요.');
            return;
        }

        const data = getSeasonData();
        if (!data) return;

        axios.post('/admin/policy/season', data)
            .then(() => {
                showAlertModal('등록 완료되었습니다.');
                resetForm();
            })
            .catch(handleError);
    }

    /* 시즌 수정 */
    function updateSeason() {
        if (!isEditMode) {
            showAlertModal('수정할 항목을 선택하세요.');
            return;
        }

        const policyId = document.getElementById('season-id').value;
        if (!policyId) {
            showAlertModal('정책 ID가 없습니다.');
            return;
        }

        const data = getSeasonData();
        if (!data) return;

        axios.put(`/admin/policy/season/${policyId}`, data)
            .then(() => {
                showAlertModal('저장 완료되었습니다.');
                resetForm();
            })
            .catch(handleError);
    }

    /* 요일 수정 */

    let originalWeekdayValues = {};

    function checkWeeklyChanged() {
        const inputs = document.querySelectorAll('.wd-inp');

        let changed = false;

        inputs.forEach(input => {
            const day = input.closest('.wd-cell').dataset.day;

            const current = parseRate(input.value);
            const original = parseRate(originalWeekdayValues[day]);

            if (current !== original) {
                changed = true;
            }
        });

        toggleWeeklySaveButton(changed);
    }

    function toggleWeeklySaveButton(enable) {
        const btn = document.getElementById('btn-weekly-save');
        if (!btn) return;

        btn.disabled = !enable;
    }

    function updateWeekly() {

        const inputs = document.querySelectorAll('.wd-inp');

        // 변경 여부 체크
        let changed = false;
        inputs.forEach(input => {
            const day = input.closest('.wd-cell').dataset.day;

            const current = parseRate(input.value);
            const original = parseRate(originalWeekdayValues[day]);

            if (current !== original) {
                changed = true;
            }
        });

        if (!changed) {
            showAlertModal('변경된 내용이 없습니다.');
            return;
        }

        const map = {}; // rate별로 요일 묶기

        document.querySelectorAll('.wd-cell').forEach(cell => {

            const day = cell.dataset.day;
            const value = parseRate(cell.querySelector('.wd-inp').value);
            if (!map[value]) map[value] = [];
            map[value].push(day);
        });

        const list = Object.keys(map).map(rate => ({
            policyName: '요일 정책',
            repeatType: 'Weekly',
            repeatValue: map[rate].join(','),
            discountRate: parseFloat(rate),
            startDate: '2000-01-01',
            endDate: '2099-12-31'
        }));

        axios.put('/admin/policy/weekly', list)
            .then(() => {
                showAlertModal('요일 정책 저장 완료되었습니다.');

                // 기준값 갱신
                inputs.forEach(input => {
                    const day = input.closest('.wd-cell').dataset.day;

                    // 포맷 맞춰 저장
                    input.value = formatRate(input.value);
                    originalWeekdayValues[day] = input.value;
                });

                // 버튼 다시 비활성화
                toggleWeeklySaveButton(false);

                resetForm();
            })
            .catch(handleError);
    }

    /* 요일 정책 값 형식 */
    function formatRate(value) {
        const num = parseFloat(value) || 0;

        if (num > 0) return `+${num.toFixed(1)}%`;
        if (num < 0) return `${num.toFixed(1)}%`;
        return '0%';
    }

    /* 요일 정책 값 비교 함수 */
    function parseRate(value) {
        return parseFloat(
            value.toString().replace('%', '').replace('+', '').trim()
        ) || 0;
    }

    /* 선택 */
    function selectSeasonFromRow(row) {

        isEditMode = true;
        toggleButtons();

        document.getElementById('season-id').value = row.dataset.id;
        document.getElementById('season-name').value = row.dataset.name;
        document.getElementById('season-repeat-type').value = row.dataset.repeat;
        document.getElementById('season-start').value = row.dataset.start;
        document.getElementById('season-end').value = row.dataset.end;
        document.getElementById('season-extra').value = row.dataset.rate;
    }

    /* card 초기화 */
    function resetForm() {

        isEditMode = false;
        toggleButtons();

        document.querySelector('#season-id').value = '';
        document.querySelector('#season-name').value = '';
        document.querySelector('#season-repeat-type').value = 'None';
        document.querySelector('#season-start').value = '';
        document.querySelector('#season-end').value = '';
        document.querySelector('#season-extra').value = '';
    }

    /* ═════ 옵션 영역 ═════ */
    function loadOptions() {
        axios.get('/admin/policy/options')
            .then(res => renderOptionTable(res.data))
            .catch(handleError);
    }

    function openOptionModal() {
        document.getElementById("modal-title").innerText = "옵션 등록";

        document.getElementById("opt-id").value = '';
        document.getElementById("opt-name").value = '';
        document.getElementById("opt-category").value = 'Meal';
        document.getElementById("opt-target").value = 'Common';

        document.getElementById("opt-common").value = '';
        document.getElementById("opt-adult").value = '';
        document.getElementById("opt-child").value = '';

        changeTarget();

        openModal('modal-option');
    }

    function saveOption() {

        const id = document.getElementById("opt-id").value;

        const name = document.getElementById("opt-name").value.trim();
        const category = document.getElementById("opt-category").value;
        const target = document.getElementById("opt-target").value;

        let price = 0;

        if (target === 'Common') {
            price = document.getElementById("opt-common").value;
        } else if (target === 'Adult') {
            price = document.getElementById("opt-adult").value;
        } else if (target === 'Child') {
            price = document.getElementById("opt-child").value;
        }

        if (!name) {
            showAlertModal("옵션명을 입력해주세요");
            return;
        }

        if (!price) {
            showAlertModal("금액을 입력해주세요");
            return;
        }

        const payload = {
            optionName: name,
            optionCategory: category,
            optionTarget: target,
            optionPrice: Number(price)
        };

        // 등록 / 수정 분기
        if (!id) {
            axios.post('/admin/policy/options', payload)
                .then(() => {
                    showAlertModal("등록 완료되었습니다.");
                    closeModal('modal-option');
                    loadOptions();
                })
                .catch(handleError);
        } else {
            axios.put(`/admin/policy/options/${id}`, payload)
                .then(() => {
                    showAlertModal("수정 완료되었습니다.");
                    closeModal('modal-option');
                    loadOptions();
                })
                .catch(handleError);
        }
    }

    function openOptionEdit(id, name, category, target, price) {

        document.getElementById("modal-title").innerText = "옵션 수정";

        document.getElementById("opt-id").value = id;
        document.getElementById("opt-name").value = name;
        document.getElementById("opt-category").value = category;
        document.getElementById("opt-target").value = target;

        // 초기화
        document.getElementById("opt-common").value = '';
        document.getElementById("opt-adult").value = '';
        document.getElementById("opt-child").value = '';

        if (target === 'Common') {
            document.getElementById("opt-common").value = price;
        } else if (target === 'Adult') {
            document.getElementById("opt-adult").value = price;
        } else if (target === 'Child') {
            document.getElementById("opt-child").value = price;
        }

        changeTarget();

        openModal('modal-option');
    }

    function changeTarget() {

        const target = document.getElementById("opt-target").value;

        const common = document.getElementById("opt-common");
        const adult = document.getElementById("opt-adult");
        const child = document.getElementById("opt-child");

        // 전체 비활성화
        common.disabled = true;
        adult.disabled = true;
        child.disabled = true;

        if (target === 'Common') {
            common.disabled = false;
        } else if (target === 'Adult') {
            adult.disabled = false;
        } else if (target === 'Child') {
            child.disabled = false;
        }
    }

    function renderOptionTable(list) {
        const tbody = document.querySelector('#tbody-options');
        if (!tbody) return;
        tbody.innerHTML = list.map(op => `
                <tr onclick="policy.openOptionEdit(
                '${op.optionId}',
                '${op.optionName}',
                '${op.optionCategory}',
                '${op.optionTarget}',
                ${op.optionPrice}
            )">
                <td>${op.optionName}</td>
                <td>${op.optionCategory}</td>
                <td>${op.optionTarget}</td>
                <td>₩${Number(op.optionPrice).toLocaleString()}</td>
            </tr>
        `).join('');
    }

    function initWeekly() {

        const inputs = document.querySelectorAll('.wd-inp');

        // 초기값 저장
        inputs.forEach(input => {
            const day = input.closest('.wd-cell').dataset.day;

            // 처음부터 포맷 맞추기
            input.value = formatRate(input.value);

            originalWeekdayValues[day] = input.value;

            input.addEventListener('input', checkWeeklyChanged);

            // 입력 후 포맷 자동 적용 (blur 추천)
            input.addEventListener('blur', () => {
                input.value = formatRate(input.value);
            });
        });

        // 버튼 비활성화
        toggleWeeklySaveButton(false);
    }

    return {
        switchTab,
        loadSeasonList,
        addSeason,
        updateSeason,
        updateWeekly,
        selectSeasonFromRow,
        resetForm,
        loadOptions,
        openOptionModal,
        saveOption,
        openOptionEdit,
        changeTarget,
        initWeekly
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    policy.loadSeasonList();
    policy.loadOptions();
    policy.initWeekly();
    policy.resetForm();
});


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
            if (err) {
                // _renderSummary(data);
                // _renderRevenueChart(data.revenueChart);

            }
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

    let isIdValid = false;
    let isEmailValid = false;

    function clearErrors() {
        document.getElementById('msg-userId').textContent = '';
        document.getElementById('msg-email').textContent = '';
    }

    function load() {
        _ajax('GET', '/api/admin/account', {}, (err, data) => {
            if (err) {
                showAlertModal('목록 조회를 실패하였습니다');
                return;
            }
            renderAccountTable(data.list || []);
        });
    }

    function renderAccountTable(list) {
        const tbody = document.getElementById('tbody-accounts');
        if (!tbody) return;

        tbody.innerHTML = list.map((a, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${a.adminId}</td>
                <td>${a.adminEmail}</td>

                <td>
                    <span class="badge ${a.adminGrade === 'SUPER' ? 'badge-gold' : 'badge-blue'}">
                        ${a.adminGrade === 'SUPER' ? '최고관리자' : '일반관리자'}
                    </span>
                </td>

                <td>
                    <span class="badge ${
            a.statement === 'Working' ? 'badge-green' :
                a.statement === 'Locked' ? 'badge-red' : 'badge-gray'}">
                        ${a.statement}
                    </span>
                </td>
                
                <td>
                    <select class="sel" onchange="accounts.updateStatement('${a.adminId}', this.value)">
                        <option value="Working" ${a.statement === 'Working' ? 'selected' : ''}>Working</option>
                        <option value="Absence" ${a.statement === 'Absence' ? 'selected' : ''}>Absence</option>
                        <option value="Leave" ${a.statement === 'Leave' ? 'selected' : ''}>Leave</option>
                        <option value="Locked" ${a.statement === 'Locked' ? 'selected' : ''}>Locked</option>
                    </select>
                </td>

                <td>
                    <span>${formatDate(a.lastLogin)}</span>
                </td>

                <td>
                    <button onclick="accounts.updatePermission('${a.adminId}','SUPER')">최고</button>
                    <button onclick="accounts.updatePermission('${a.adminId}','GENERAL')">일반</button>
                </td>
            </tr>
        `).join('');
    }

    function formatDate(dateStr) {
        if (!dateStr) return '-';

        const d = new Date(dateStr);

        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');

        const hh = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');

        return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
    }

    /* keyup 이벤트 */
    function bindEvents() {
        document.addEventListener('keyup', function (e) {

            /* 아이디 */
            if (e.target.id === 'reg-userId') {
                const value = e.target.value.trim();
                const msg = document.getElementById('msg-userId');

                if (!msg) return;

                if (!value) {
                    msg.textContent = '';
                    isIdValid = false;
                    return;
                }

                axios.get(`/api/admin/account/check?type=id&value=${value}`)
                    .then(res => {
                        if (res.data.exists) {
                            msg.style.color = 'red';
                            msg.textContent = '이미 존재하는 아이디입니다.';
                            isIdValid = false;
                        } else {
                            msg.style.color = 'blue';
                            msg.textContent = '사용 가능한 아이디입니다.';
                            isIdValid = true;
                        }
                    });
            }

            /* 이메일 */
            if (e.target.id === 'reg-email') {
                const value = e.target.value.trim();
                const msg = document.getElementById('msg-email');

                if (!msg) return;

                if (!value) {
                    msg.textContent = '';
                    isEmailValid = false;
                    return;
                }

                axios.get(`/api/admin/account/check?type=email&value=${value}`)
                    .then(res => {
                        if (res.data.exists) {
                            msg.style.color = 'red';
                            msg.textContent = '이미 존재하는 이메일입니다.';
                            isEmailValid = false;
                        } else {
                            msg.style.color = 'blue';
                            msg.textContent = '사용 가능한 이메일입니다.';
                            isEmailValid = true;
                        }
                    });
            }
        });
    }

    function register() {
        clearErrors()

        if (!isIdValid || !isEmailValid) {
            showAlertModal('중복 값을 확인해주세요.');
            return;
        }

        const payload = {
            adminName: document.querySelector('#reg-username')?.value,
            adminId: document.querySelector('#reg-userId')?.value,
            adminEmail: document.querySelector('#reg-email')?.value,
            adminPhone: document.querySelector('#reg-phone')?.value,
            adminGrade: document.querySelector('input[name="reg-role"]:checked')?.value,
        };

        _ajax('POST', '/api/admin/account', payload, (err) => {
            if (err) {
                showAlertModal('등록을 실패하였습니다.');
                return;
            }
            closeModal('modal-acct-reg');
            openModal('modal-acct-reg-done');
            load();
        });
    }

    function update(id) {
        const payload = {
            adminEmail: document.querySelector('#edit-email')?.value,
            adminPhone: document.querySelector('#edit-phone')?.value,
        };

        _ajax('PUT', `/api/admin/account/${id}`, payload, (err) => {
            if (err) {
                showAlertModal('수정을 실패하였습니다.');
                return;
            }
            closeModal('modal-acct-edit');
            load();
        });
    }

    function updatePermission(adminId, adminGrade) {
        _ajax('PATCH', `/api/admin/account/${adminId}/adminGrade`, {adminGrade}, (err) => {
            if (err) {
                showAlertModal('권한 변경을 실패하였습니다');
                return;
            }
            load();
        });
    }

    function updateStatement(adminId, statement) {
        _ajax('PATCH', `/api/admin/account/${adminId}/statement`, {statement}, (err) => {
            if (err) {
                showAlertModal('상태 변경을 실패하였습니다');
                return;
            }
            load();
        });
    }

    return {
        load,
        register,
        update,
        updatePermission,
        updateStatement,
        bindEvents
    };
})();

/* ═══════════════════════════════════════════════
   mypage.js
══════════════════════════════════════════════ */
const mypage = (() => {
    let originalEmail = '';
    let originalPhone = '';
    let emailVerified = false;
    let timerInterval = null;
    let remainSeconds = 300;

    function load() {

        originalEmail = document.getElementById('email-input')?.value || '';
        originalPhone = document.getElementById('phone-input')?.value || '';

        console.log('originalEmail:', originalEmail);

        _ajax('GET', '/api/admin/mypage', {}, (err, data) => {
            if (err) {
                showAlertModal('목록 조회를 실패하였습니다');
                return;
            }

            const emailInput = document.getElementById('email-input');

            if (emailInput) {
                emailInput.addEventListener('input', () => {
                    emailVerified = false;
                });
            }
        });
    }

    function sendEmailVerify() {
        const email = document.getElementById('email-input').value.trim();

        if (!email) {
            showAlertModal('이메일을 입력해주세요.');
            return;
        }

        _ajax('POST', '/api/admin/email/verify', {email}, (err, res) => {
            if (err || !res.success) {
                showAlertModal(res?.message || '인증번호 발송을 실패하였습니다');
                return;
            }

            emailVerified = false;

            document.getElementById('verify-email-display').value = email;
            openModal('modal-email-verify');

            startTimer();
        });
    }

    function confirmEmailVerify() {
        const email = document.getElementById('verify-email-display').value;
        const phone = document.getElementById('phone-input').value;
        const code = document.getElementById('verify-code').value.trim();

        if (!code) {
            showAlertModal('인증번호를 입력해주세요.');
            return;
        }

        _ajax('POST', '/api/admin/email/verify/confirm', {email, code}, (err, res) => {
            if (err || !res.success) {
                showAlertModal(res?.message || '인증을 실패하였습니다');
                return;
            }

            emailVerified = true;

            // 기준값 업데이트
            originalEmail = email;
            originalPhone = phone;

            stopTimer();
            closeModal('modal-email-verify');

            showAlertModal('이메일 인증을 완료하였습니다');
        });
    }

    function startTimer() {
        stopTimer();
        remainSeconds = 300;
        updateTimerText();

        timerInterval = setInterval(() => {
            remainSeconds--;
            updateTimerText();

            if (remainSeconds <= 0) {
                stopTimer();
                showAlertModal('인증 시간이 만료되었습니다.');
            }
        }, 1000);
    }

    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function updateTimerText() {
        const el = document.getElementById('verify-timer');
        if (!el) return;

        const min = String(Math.floor(remainSeconds / 60)).padStart(2, '0');
        const sec = String(remainSeconds % 60).padStart(2, '0');

        el.textContent = `남은 시간 ${min}:${sec}`;
    }

    function submitMypage() {
        const email = document.getElementById('email-input').value.trim();
        const phone = document.getElementById('phone-input').value.trim();

        const currentPw = document.getElementById('current-pw').value;
        const newPw = document.getElementById('new-pw').value;
        const confirmPw = document.getElementById('confirm-pw').value;

        // 변경 여부 체크
        const isEmailChanged = email !== originalEmail;
        const isPhoneChanged = phone !== originalPhone;
        const isPasswordChanged = !!newPw;

        const isAnyChanged = isEmailChanged || isPhoneChanged || isPasswordChanged;

        if (!isAnyChanged) {
            showAlertModal('변경된 내용이 없습니다.');
            return;
        }

        // 하나라도 변경 시 이메일 인증 필수
        if (isAnyChanged && !emailVerified) {
            openModal('modal-mypage-unverified');
            return;
        }

        // 비밀번호 검증
        if (newPw) {
            if (!currentPw) {
                showAlertModal('현재 비밀번호를 입력해주세요.');
                return;
            }
            if (newPw !== confirmPw) {
                showAlertModal('비밀번호가 일치하지 않습니다.');
                return;
            }
        }

        // 기본 정보 수정
        _ajax('PUT', '/api/admin/mypage', {
            adminEmail: email,
            adminPhone: phone
        }, (err) => {
            if (err) {
                showAlertModal('정보 수정을 실패하였습니다');
                return;
            }

            // 비밀번호 변경
            if (newPw) {
                _ajax('PATCH', '/api/admin/mypage/password', {
                    currentPassword: currentPw,
                    newPassword: newPw
                }, (err2) => {
                    if (err2) {
                        showAlertModal('비밀번호 변경을 실패하였습니다');
                        return;
                    }
                    openModal('modal-mypage-done');
                });
            } else {
                openModal('modal-mypage-done');
            }
        });
    }

    return {
        load,
        sendEmailVerify,
        confirmEmailVerify,
        submitMypage
    };

})();