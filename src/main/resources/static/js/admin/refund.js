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

    function init() {
        load();
    }

    return {
        init,
        load,
        openRefundModal,
        approve
    };
})();

(function () {
    if (document.body.dataset.page !== 'refund') return;

    refund.init();
})();