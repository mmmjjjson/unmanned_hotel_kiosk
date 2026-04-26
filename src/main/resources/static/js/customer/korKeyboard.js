;(function () {
    'use strict'

    // 자음, 모음 배열
    const keys = [
        'ㄱ','ㄴ','ㄷ','ㄹ','ㅁ',
        'ㅂ','ㅅ','ㅇ','ㅈ','ㅊ',
        'ㅋ','ㅌ','ㅍ','ㅎ', 'ㅏ',
        'ㅑ','ㅓ','ㅕ','ㅗ','ㅛ',
        'ㅜ','ㅠ','ㅡ','ㅣ'
    ];

    let activeInput = null;
    const panel = document.createElement('div');
    panel.className = 'kb-panel';

    // 키보드 HTML 생성
    let keysHtml = keys.map(k => `<button class="kb-key" data-k="${k}">${k}</button>`).join('');
    panel.innerHTML = `
        <div class="np-handle"></div>
        <div class="kb-grid">
            ${keysHtml}
            <button class="kb-key kb-func" data-a="clear">전체삭제</button>
            <button class="kb-key kb-func" data-a="del">⌫</button>
            <button class="kb-key kb-confirm" data-a="confirm">확 인</button>
        </div>
    `;
    document.body.appendChild(panel);

    // 키보드 숨기기
    function hideKoKb() {
        panel.classList.remove('kb-open');
        if (typeof overlay !== 'undefined') overlay.classList.remove('np-open');
        if (activeInput) activeInput.blur();
        activeInput = null;
    }

    // 한글 조합 로직
    panel.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn || !activeInput) return;

        const k = btn.dataset.k;
        const a = btn.dataset.a;

        if (k) {
            let characters = Hangul.disassemble(activeInput.value);
            characters.push(k);
            activeInput.value = Hangul.assemble(characters);
        } else if (a === 'del') {
            let characters = Hangul.disassemble(activeInput.value);
            characters.pop();
            activeInput.value = Hangul.assemble(characters);
        } else if (a === 'clear') {
            activeInput.value = '';
        } else if (a === 'confirm') {
            hideKoKb();
            return;
        }

        if (activeInput) {
            activeInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
    });

    // 입력창 클릭 시 키보드 띄우기
    document.addEventListener('focusin', (e) => {
        if (e.target.dataset.hangul !== undefined) {
            activeInput = e.target;
            panel.classList.add('kb-open');
        }
    });

    window.KoKey = { close: () => hideKoKb };
})();