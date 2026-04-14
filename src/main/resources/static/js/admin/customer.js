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

    function init() {
        const firstRow = document.querySelector('#tbody-customers tr[data-id]');

        if (firstRow) {
            const id = firstRow.dataset.id;

            // 상세 조회
            loadDetail(id);
        }
    }

    return {
        init,
        search,
        loadDetail
    };
})();

(function () {
    if (document.body.dataset.page !== 'customer') return;

    customer.init();
})();