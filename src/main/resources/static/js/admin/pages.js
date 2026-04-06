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
        _ajax('GET', '/admin/reservations', {keyword, date, status}, (err, data) => {
            if (err) return;
            renderTable(data?.list ?? []);
        });
    }

    /** 예약 상세 로드 → 모달 */
    function loadDetail(id) {
        _ajax('GET', `/admin/reservations/${id}`, {}, (err, data) => {
            if (err) return;
            // _fillDetailModal(data);

            // 데이터 세팅
            document.querySelector('#detail-id').textContent = data.reservationId;
            document.querySelector('#detail-guest').textContent = data.memberName;
            document.querySelector('#detail-room').textContent = data.roomNo;
            document.querySelector('#detail-checkin').textContent = data.checkIn;
            document.querySelector('#detail-checkout').textContent = data.checkOut;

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
        _ajax('PUT', `/admin/reservations/${id}`, payload, (err) => {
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
        _ajax('PATCH', `/admin/reservations/${id}/status`, {status}, (err) => {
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
                alert('등록에 실패하였습니다.');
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
                alert('삭제를 실패하였습니다.');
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

    /* 정책 탭 이동 */
    function switchTab(el, targetId) {
        document.querySelectorAll('#policy-tab-bar .tab-item')
            .forEach(t => t.classList.remove('active'));

        el.classList.add('active');

        ['policy-season', 'policy-option']
            .forEach(id => {
                document.getElementById(id).style.display = (id === targetId ? '' : 'none');
            });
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
            alert('시즌명을 입력하세요.');
            name.focus();
            return null;
        }
        if (!repeatType.value) {
            alert('반복 주기를 선택하세요.');
            repeatType.focus();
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
            alert('요금을 숫자로 입력하세요.');
            extra.focus();
            return null;
        }
        if (start.value > end.value) {
            alert('종료일은 시작일보다 이후여야 합니다.');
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
            alert('신규 등록은 초기화 후 사용하세요.');
            return;
        }

        const data = getSeasonData();
        if (!data) return;

        axios.post('/admin/policy', data)
            .then(() => {
                alert('등록 완료되었습니다.')
                location.reload()
            })
            .catch(handleError);
    }

    /* 시즌 수정 */
    function updateSeason() {

        if (!isEditMode) {
            alert('수정할 항목을 선택하세요.');
            return;
        }

        const policyId = document.getElementById('season-id').value;

        if (!policyId) {
            alert('정책 ID가 없습니다.');
            return;
        }

        const data = getSeasonData();
        if (!data) return;

        axios.put(`/admin/policy/${policyId}`, data)
            .then(() => {
                alert('저장 완료되었습니다.')
                location.reload()
            })
            .catch(handleError);
    }

    /* 요일 수정 */
    function updateWeekly() {

        const map = {}; // rate별로 요일 묶기

        document.querySelectorAll('.wd-cell').forEach(cell => {

            const day = cell.dataset.day;
            const value = parseFloat(cell.querySelector('.wd-inp').value.trim().replace('%', '').replace('+', '')) || 0;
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
                alert('요일 정책 저장 완료되었습니다.');
                location.reload();
            })
            .catch(handleError);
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
        axios.get('/api/admin/policy/options')
            .then(res => renderOptionTable(res.data?.list ?? []))
            .catch(handleError);
    }

    function registerOption() {
        const payload = {
            name: document.querySelector('#opt-name')?.value.trim(),
            adult: document.querySelector('#opt-adult')?.value.trim(),
            child: document.querySelector('#opt-child')?.value.trim() || null,
        };
        if (!payload.name || !payload.adult) {
            alert('옵션명과 대인 요금은 필수입니다.');
            return;
        }

        axios.post('/api/admin/policy/options', payload)
            .then(() => {
                closeModal('modal-option-reg');
                loadOptions();
            })
            .catch(handleError);
    }

    function updateOption() {
        const id = document.querySelector('#opt-edit-id')?.value;
        const payload = {
            name: document.querySelector('#opt-edit-name')?.value.trim(),
            adult: document.querySelector('#opt-edit-adult')?.value.trim(),
            child: document.querySelector('#opt-edit-child')?.value.trim() || null,
        };

        axios.put(`/api/admin/policy/options/${id}`, payload)
            .then(() => {
                closeModal('modal-option-edit');
                loadOptions();
            })
            .catch(handleError);
    }

    function openOptionEdit(id, name, adult, child) {
        document.querySelector('#opt-edit-id').value = id;
        document.querySelector('#opt-edit-name').value = name;
        document.querySelector('#opt-edit-adult').value = adult;
        document.querySelector('#opt-edit-child').value = child;
        openModal('modal-option-edit');
    }

    function renderOptionTable(list) {
        const tbody = document.querySelector('#tbody-options');
        if (!tbody) return;
        tbody.innerHTML = list.map(op => `
            <tr>
                <td>${op.name}</td>
                <td>₩${Number(op.adult).toLocaleString()}</td>
                <td>${op.child != null ? '₩' + Number(op.child).toLocaleString() : '-'}</td>
                <td>
                    <button class="btn btn-ghost btn-xs"
                        onclick="policy.openOptionEdit('${op.id}','${op.name}','${op.adult}','${op.child ?? ''}')">
                        수정
                    </button>
                </td>
            </tr>`).join('');
    }

    return {
        switchTab,
        addSeason,
        updateSeason,
        updateWeekly,
        selectSeasonFromRow,
        resetForm,
        loadOptions,
        registerOption,
        updateOption,
        openOptionEdit
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('page-policy')) policy.loadOptions();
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
                alert('목록 조회 실패');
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
            alert('중복 값을 확인해주세요.');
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
                alert('등록에 실패하였습니다.');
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
                alert('수정을 실패하였습니다.');
                return;
            }
            closeModal('modal-acct-edit');
            load();
        });
    }

    function updatePermission(adminId, adminGrade) {
        _ajax('PATCH', `/api/admin/account/${adminId}/adminGrade`, {adminGrade}, (err) => {
            if (err) {
                alert('권한 변경 실패');
                return;
            }
            load();
        });
    }

    function updateStatement(adminId, statement) {
        _ajax('PATCH', `/api/admin/account/${adminId}/statement`, {statement}, (err) => {
            if (err) {
                alert('상태 변경 실패');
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
    let emailVerified = false;
    let timerInterval = null;
    let remainSeconds = 300;

    function load() {

        originalEmail = document.getElementById('email-input')?.value || '';

        console.log('originalEmail:', originalEmail);

        _ajax('GET', '/api/admin/mypage', {}, (err, data) => {
            if (err) {
                alert('목록 조회 실패');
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
            alert('이메일을 입력해주세요.');
            return;
        }

        _ajax('POST', '/api/admin/email/verify', {email}, (err, res) => {
            if (err || !res.success) {
                alert(res?.message || '인증번호 발송 실패');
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
        const code = document.getElementById('verify-code').value.trim();

        if (!code) {
            alert('인증번호를 입력해주세요.');
            return;
        }

        _ajax('POST', '/api/admin/email/verify/confirm', {email, code}, (err, res) => {
            if (err || !res.success) {
                alert(res?.message || '인증 실패');
                return;
            }

            emailVerified = true;

            stopTimer();
            closeModal('modal-email-verify');

            alert('이메일 인증 완료');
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
                alert('인증 시간이 만료되었습니다.');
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

        // 이메일 변경 시 인증 체크
        if (email !== originalEmail && !emailVerified) {
            openModal('modal-mypage-unverified');
            return;
        }

        // 비밀번호 검증
        if (newPw) {
            if (!currentPw) {
                alert('현재 비밀번호를 입력해주세요.');
                return;
            }
            if (newPw !== confirmPw) {
                alert('비밀번호가 일치하지 않습니다.');
                return;
            }
        }

        // 기본 정보 수정
        _ajax('PUT', '/api/admin/mypage', {
            adminEmail: email,
            adminPhone: phone
        }, (err) => {
            if (err) {
                alert('정보 수정 실패');
                return;
            }

            // 비밀번호 변경
            if (newPw) {
                _ajax('PATCH', '/api/admin/mypage/password', {
                    currentPassword: currentPw,
                    newPassword: newPw
                }, (err2) => {
                    if (err2) {
                        alert('비밀번호 변경 실패');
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