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

    function init() {
        load();
    }

    return {
        init,
        switchTab,
        load,
        downloadExcel
    };
})();

(function () {
    if (document.body.dataset.page !== 'statistic') return;

    statistic.init();
})();