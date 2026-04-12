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

    /** 예약 목록 조회 */
    function search() {
        const keyword = document.querySelector('#res-keyword')?.value.trim();
        const date    = document.querySelector('#res-date')?.value;
        const status  = document.querySelector('#res-status')?.value;
        console.log(keyword, date, status)

        const params = new URLSearchParams();

        if (keyword) params.append("keyword", keyword);
        if (date) params.append("date", date);

        if (status) {
            params.append("payStatus", status);
            console.log(status)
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
            payStatus   : selectedStatus
        };
        _ajax('PUT', `/admin/reservation/${id}`, payload, (err) => {
            if (err) { alert('저장 실패'); return; }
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
        if (!tbody) return;
        setStatus(reservation.payStatus);
        tbody.innerHTML = list.map(r => `
      <tr onclick="selectRow(this)">
        <td class="fw700">${r.reservationId}</td>
        <td>${r.memberName}</td>
        <td>${r.roomNo}</td>
        <td>${r.checkinDate}</td>
        <td>${r.checkoutDate}</td>
        <td><span class="badge ${STATUS_MAP[r.payStatus]?.class || 'badge-gray'}">${STATUS_MAP[r.payStatus]?.label || r.payStatus}</span></td>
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

    return { search, loadDetail, save};
})();