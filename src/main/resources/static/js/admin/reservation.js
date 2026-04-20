/* ══════════════════════════════════════════════════════
   reservation.js
══════════════════════════════════════════════════════ */
const reservation = (() => {

    const STATUS_MAP = {
        Waiting: { label: '대기', class: 'badge-yellow' },
        Success: { label: '결제 확정', class: 'badge-blue' },
        Refund:  { label: '환불', class: 'badge-orange' },
        Failed:  { label: '취소', class: 'badge-red' }
    };

    let currentTab = 'RESERVATION';

    function updateTitle() {
        const el = document.getElementById('page-title');
        if (!el) return;

        el.textContent = (currentTab === 'REFUND')
            ? '환불 관리'
            : '예약 관리';
    }

    function changeTab(tab, e) {
        currentTab = tab;

        document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');

        updateTitle();     // 제목 변경
        search();
    }

    function renderModeUI() {
        const titleEl = document.getElementById('page-title');
        if (!titleEl) return;

        if (currentTab === 'REFUND') {
            titleEl.textContent = '환불 관리';
        } else {
            titleEl.textContent = '예약 관리';
        }
    }

    /** 예약 목록 조회 */
    async function search() {
        const keyword = document.querySelector('#res-keyword')?.value.trim();
        const date    = document.querySelector('#res-date')?.value;
        const status  = document.querySelector('#res-status')?.value;
        console.log(keyword, date, status)

        const params = {};

        if (keyword) params.keyword = keyword;
        if (date) params.date = date;
        if (status) {
            params.payStatus = status;
            console.log(status)
        }

        try {
            const res = await axios.get('/admin/reservation/search', { params });

            let list = res.data;

            if (currentTab === 'REFUND') {
                list = list.filter(r => r.payStatus === 'Refund');
            }

            renderTable(list);

        } catch (e) {
            console.error(e);
        }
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
            payStatus   : selectedStatus
        };
        _ajax('PUT', `/admin/reservation/${id}`, payload, (err) => {
            if (err) { showAlertModal('저장이 실패되었습니다'); return; }
            showAlertModal('변경 사항이 저장되었습니다.');
            closeModal('modal-res-detail');
            loadReservations();
        });
    }

    /** 상태 변경 */
    let selectedStatus = null;

    document.querySelectorAll('#status-group button').forEach(btn => {
        btn.addEventListener('click', function () {

            // 1. 기존 선택 제거
            document.querySelectorAll('#status-group button')
                .forEach(b => b.classList.remove('active'));

            // 2. 현재 버튼 선택 표시
            this.classList.add('active');

            // 3. 값 저장
            selectedStatus = this.dataset.status;

            console.log("선택된 상태:", selectedStatus);
        });
    });

    function setStatus(status) {
        selectedStatus = status;

        document.querySelectorAll('#status-group button').forEach(btn => {
            btn.classList.remove('active');

            if (btn.dataset.status === status) {
                btn.classList.add('active');
            }
        });
    }

    function renderTable(list) {
        const tbody = document.getElementById('tbody-reservations');
        const thead = document.querySelector('.tbl thead tr');

        if (currentTab === 'RESERVATION') {

            thead.innerHTML = `
            <th>예약번호</th>
            <th>고객명</th>
            <th>객실</th>
            <th>체크인</th>
            <th>체크아웃</th>
            <th>상태</th>
            <th>상세</th>
        `;

            tbody.innerHTML = list.map(r => `
            <tr>
                <td>${r.reservationId}</td>
                <td>${r.memberName}</td>
                <td>${r.roomNo}</td>
                <td>${r.checkinDate}</td>
                <td>${r.checkoutDate}</td>
                <td>${r.status}</td>
                <td>
                    <button class="btn btn-ghost btn-xs"
                        onclick="reservation.loadDetail('${r.reservationId}')">
                        상세
                    </button>
                </td>
            </tr>
        `).join('');
        }

        if (currentTab === 'REFUND') {

            thead.innerHTML = `
            <th>예약번호</th>
            <th>고객명</th>
            <th>객실</th>
            <th>체크인</th>
            <th>환불금액</th>
            <th>상태</th>
        `;

            tbody.innerHTML = list.map(r => `
            <tr>
                <td>${r.reservationId}</td>
                <td>${r.memberName}</td>
                <td>${r.roomNo}</td>
                <td>${r.checkinDate}</td>
                <td>₩${Number(r.totalAmount ?? 0).toLocaleString()}</td>
                <td><span class="badge badge-orange">환불 완료</span></td>
            </tr>
        `).join('');
        }
    }

    async function cancel(id) {
        if (!confirm('환불을 처리하시겠습니까?')) return;

        try {
            await axios.put(`/admin/reservation/${id}/cancel`);

            showAlertModal('환불 완료되었습니다.');

            // 모달 닫기
            closeModal('modal-res-detail');

            // 탭 active 변경
            const refundTabBtn = document.querySelectorAll('.tab-item')[1];
            reservation.changeTab('REFUND', { target: refundTabBtn });
            
            updateTitle();
            search();
        } catch (e) {
            if (e.response?.status === 400) {
                showAlertModal('이미 취소된 예약입니다.');
            } else if (e.response?.status === 500) {
                showAlertModal('서버 오류입니다.');
            } else {
                showAlertModal('환불 실패하였습니다.');
            }
        }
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

    function init() {
        search();
    }

    return {
        init,
        updateTitle,
        changeTab,
        renderModeUI,
        search,
        cancel,
        loadDetail,
        save
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    reservation.updateTitle();
});

(function () {
    if (document.body.dataset.page !== 'reservation') return;

    reservation.init();
})();