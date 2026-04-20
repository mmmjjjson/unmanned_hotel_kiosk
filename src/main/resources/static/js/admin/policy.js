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

        // 일반 관리자는 무조건 비활성화
        if (!isSuperAdmin) {
            btn.disabled = true;
            return;
        }

        btn.disabled = !enable;
    }

    function updateWeekly() {
        if (!isSuperAdmin) {
            showAlertModal('권한이 없습니다.');
            return;
        }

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
        if (!isSuperAdmin) {
            showAlertModal('권한이 없습니다.');
            return;
        }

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

    function init() {
        policy.loadSeasonList();
        policy.loadOptions();
        policy.initWeekly();
        policy.resetForm();
    }

    return {
        init,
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

(function () {
    if (document.body.dataset.page !== 'policy') return;

    policy.init();
})();