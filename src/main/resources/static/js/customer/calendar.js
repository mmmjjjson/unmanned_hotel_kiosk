/* ================================================
   calendar.js
   달력 공통 로직

   사용법:
   1. HTML에 <div class="cal-grid" id="calGrid"></div> 배치
   2. CalendarModule.init(options) 호출

   options:
   - gridId      : 달력 그리드 엘리먼트 id (기본 'calGrid')
   - monthId     : 월 표시 엘리먼트 id     (기본 'calMonth')
   - prevBtnId   : 이전 달 버튼 id         (기본 'prevBtn')   — null이면 무시
   - nextBtnId   : 다음 달 버튼 id         (기본 'nextBtn')   — null이면 무시
   - showPrice   : 날짜별 가격 표시 여부   (기본 true)
   - fixCheckin  : 체크인을 오늘로 고정    (기본 false)
                   true면 체크아웃 날짜만 선택 가능
   - onSelect    : 날짜 선택 콜백 function({ checkin, checkout })
   ================================================ */

const CalendarModule = (() => {

    /* ── 내부 상태 ── */
    let _opts        = {};
    let _curYear     = 0;
    let _curMonth    = 0;
    let _checkin     = null;   /* Date | null */
    let _checkout    = null;   /* Date | null */
    const _today     = (() => { const d = new Date(); d.setHours(0,0,0,0); return d; })();

    /* ── 샘플 가격 (실서비스에서는 API로 교체) ── */
    function _samplePrice(y, m, d) {
        const seed  = (y * 500 + m * 31 + d) % 17;
        const bases = [54.9,51.6,69.3,83.6,55,63.4,99,104.5,70.4,
            80.1,94.6,80.1,76.4,121,70.4,90.6,115.6];
        return bases[seed];
    }

    function _priceClass(p) {
        if (p >= 100) return 'price-high';
        if (p <= 60)  return 'price-low';
        return '';
    }

    /* ── 달력 렌더 ── */
    function _render() {
        const monthEl  = document.getElementById(_opts.monthId  || 'calMonth');
        const gridEl   = document.getElementById(_opts.gridId   || 'calGrid');
        const prevBtn  = _opts.prevBtnId ? document.getElementById(_opts.prevBtnId) : null;

        if (monthEl) {
            monthEl.textContent =
                `${_curYear}.${String(_curMonth + 1).padStart(2,'0')}.`;
        }

        /* 이전 달 버튼: 현재 달이면 비활성 */
        if (prevBtn) {
            const isCurrentMonth =
                _curYear  === _today.getFullYear() &&
                _curMonth === _today.getMonth();
            prevBtn.disabled = isCurrentMonth;
        }

        const days     = ['일','월','화','수','목','금','토'];
        const firstDay = new Date(_curYear, _curMonth, 1).getDay();
        const lastDate = new Date(_curYear, _curMonth + 1, 0).getDate();

        let html = days.map((d, i) =>
            `<div class="cal-day-header ${i===0?'sun':i===6?'sat':''}">${d}</div>`
        ).join('');

        /* 빈 칸 */
        for (let i = 0; i < firstDay; i++) {
            html += `<div class="cal-cell empty"></div>`;
        }

        for (let d = 1; d <= lastDate; d++) {
            const date    = new Date(_curYear, _curMonth, d);
            const dow     = date.getDay();
            const isPast  = date < _today;
            const isToday = date.getTime() === _today.getTime();

            /* fixCheckin 모드: 오늘이 체크인, 오늘 이전 비활성 */
            const isDisabled = _opts.fixCheckin
                ? (isPast && !isToday)
                : isPast;

            const price  = _samplePrice(_curYear, _curMonth + 1, d);
            const pClass = _priceClass(price);

            let cls   = 'cal-cell';
            let label = '';

            if (dow === 0) cls += ' sun';
            if (dow === 6) cls += ' sat';
            if (isDisabled) cls += ' disabled';

            const ci = _checkin;
            const co = _checkout;

            if (_opts.fixCheckin && isToday) {
                /* 체크인 고정 모드: 오늘 = 체크인 */
                cls  += ' checkin';
                if (!co) cls += ' alone';
                label = '체크인';
            } else if (ci && date.getTime() === ci.getTime()) {
                cls  += ' checkin';
                if (!co) cls += ' alone';
                label = '체크인';
            } else if (co && date.getTime() === co.getTime()) {
                cls  += ' checkout';
                label = '체크아웃';
            } else if (ci && co && date > ci && date < co) {
                cls += ' in-range';
            }

            const showPrice = _opts.showPrice !== false;
            const priceHtml = (showPrice && !isDisabled && !label)
                ? `<span class="cell-price ${pClass}">${price}만</span>`
                : '';
            const labelHtml = label
                ? `<span class="cell-label">${label}</span>`
                : '';

            /* 체크인 고정 모드에서 오늘은 클릭 불가 */
            const noClick = isDisabled || (_opts.fixCheckin && isToday);
            const clickAttr = noClick
                ? ''
                : `onclick="CalendarModule._handleClick(${_curYear},${_curMonth},${d})"`;

            html += `<div class="${cls}" ${clickAttr}>
        <span class="cell-date">${d}</span>
        ${labelHtml || priceHtml}
      </div>`;
        }

        if (gridEl) gridEl.innerHTML = html;
    }

    /* ── 날짜 클릭 핸들러 (전역 노출 필요) ── */
    function _handleClick(y, m, d) {
        const date = new Date(y, m, d);

        if (_opts.fixCheckin) {
            /* 체크아웃만 선택 */
            if (date <= _today) return;
            _checkout = date;
        } else {
            /* 체크인 → 체크아웃 순서 선택 */
            if (!_checkin || (_checkin && _checkout)) {
                _checkin  = date;
                _checkout = null;
            } else {
                if (date <= _checkin) { _checkin = date; _checkout = null; }
                else _checkout = date;
            }
        }

        _render();

        if (_opts.onSelect) {
            _opts.onSelect({ checkin: _checkin, checkout: _checkout });
        }
    }

    /* ── 월 이동 ── */
    function moveMonth(dir) {
        _curMonth += dir;
        if (_curMonth > 11) { _curMonth = 0; _curYear++; }
        if (_curMonth < 0)  { _curMonth = 11; _curYear--; }

        /* 현재 달보다 이전으로 못 가게 */
        if (_curYear < _today.getFullYear() ||
            (_curYear === _today.getFullYear() && _curMonth < _today.getMonth())) {
            _curYear  = _today.getFullYear();
            _curMonth = _today.getMonth();
        }
        _render();
    }

    /* ── 초기화 ── */
    function init(options = {}) {
        _opts     = options;
        _curYear  = _today.getFullYear();
        _curMonth = _today.getMonth();

        /* fixCheckin 모드: 체크인을 오늘로 고정 */
        if (_opts.fixCheckin) {
            _checkin  = new Date(_today);
            _checkout = null;
        } else {
            _checkin  = null;
            _checkout = null;
        }

        _render();
    }

    /* ── 현재 선택값 반환 ── */
    function getSelection() {
        return { checkin: _checkin, checkout: _checkout };
    }

    /* ── 공개 API ── */
    return { init, moveMonth, getSelection, _handleClick };

})();