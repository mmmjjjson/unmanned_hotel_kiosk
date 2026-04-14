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
        document.getElementById('inv-edit-title').value = name || '';
        document.getElementById('inv-edit-qty').value = qty || 0;
        document.getElementById('inv-edit-min').value = min || 0;

        openModal('modal-inv-edit');
    }

    function register() {
        const payload = {
            stockName: document.querySelector('#inv-name')?.value,
            stockCount: document.querySelector('#inv-qty')?.value,
            minStock: document.querySelector('#inv-min')?.value,
        };
        console.log(payload);
        _ajax('POST', '/admin/stock', payload, (err) => {
            if (err) { showAlertModal('등록이 실패되었습니다. 다시 시도해주세요.'); return; }
            document.querySelector('#inv-name').value = '';
            document.querySelector('#inv-qty').value = '';
            document.querySelector('#inv-min').value = '';
            showAlertModal("새로운 재고가 등록되었습니다.");
            load();
        });
    }

    function update() {
        const id = document.querySelector('#inv-edit-id')?.value;
        console.log(id)

        if (!id) {
            alert("잘못된 접근입니다. (ID 없음)");
            return;
        }
        const payload = {
            stockName: document.querySelector('#inv-edit-title')?.value,
            stockCount: document.querySelector('#inv-edit-qty')?.value,
            minStock: document.querySelector('#inv-edit-min')?.value,
        };
        console.log(payload);
        _ajax('PUT', `/admin/stock/${id}`, payload, (err) => {
            if (err) {
                console.log(err);
                showAlertModal('수정이 실패되었습니다.');
                return;
            }
            showAlertModal('수정이 완료되었습니다.')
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
                item.stockCount < item.minStock * 0.5
                    ? { color: 'var(--c-red)', badge: '부족', badgeCls: 'badge-red' }
                    : item.stockCount < item.minStock
                        ? { color: 'var(--c-yellow)', badge: '경고', badgeCls: 'badge-yellow' }
                        : { color: 'var(--c-green)', badge: '정상', badgeCls: 'badge-green' };

            return `
        <div class="inv-item">
          <div class="inv-ico">📦</div>

          <div class="inv-info">
            <div class="inv-name">${item.stockName}</div>
          </div>

          <div class="inv-bar-col">
            <div class="inv-bar-labels">
              <span>${item.stockCount}개</span>
              <span>최소 ${item.minStock}개</span>
            </div>
            <div class="inv-bar-bg">
              <div class="inv-bar-fill" style="width:${pct}%;background:${color}"></div>
            </div>
          </div>

          <div class="inv-qty" style="color:${color}">
            ${item.stockCount} / ${item.minStock}<br>
            <span class="badge ${badgeCls}">${badge}</span>
          </div>

          <div class="inv-actions">
            <button class="btn btn-ghost btn-sm"
                data-id="${item.stockId}"
                data-name="${item.stockName}"
                data-qty="${item.stockCount}"
                data-min="${item.minStock}"
                onclick="stock.openEditFromBtn(this)">
              수정
            </button>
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

    function init() {
        load();
    }

    return {
        init,
        load,
        register,
        update,
        search,
        openEditFromBtn
    };
})();

(function () {
    if (document.body.dataset.page !== 'stock') return;

    stock.init();
})();