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
                showAlertModal('목록 조회를 실패하였습니다');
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

                <td class="col-grade">
                    <span class="badge ${a.adminGrade === 'SUPER' ? 'badge-gold' : 'badge-blue'}">
                        ${a.adminGrade === 'SUPER' ? '최고관리자' : '일반관리자'}
                    </span>
                </td>

                <td>
                    <span class="badge ${a.statement === 'Working' ? 'badge-green' : a.statement === 'Locked' ? 'badge-red' : 'badge-gray'}">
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
                    <div class="perm-toggle ${a.adminGrade === 'SUPER' ? 'super' : ''}" data-account-id="${a.adminId}">
                        <div class="perm-slider"></div>
                    
                        <div class="perm-btn super ${a.adminGrade === 'SUPER' ? 'on' : ''}" onclick="accounts.togglePerm(this, 'SUPER')">최고</div>
                
                        <div class="perm-btn general ${a.adminGrade === 'GENERAL' ? 'on' : ''}" onclick="accounts.togglePerm(this, 'GENERAL')">일반</div>
                    </div>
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

            /* 검색 */
            if (e.target.id === 'acct-keyword') {
                const keyword = e.target.value;

                _ajax('GET', `/api/admin/account?keyword=${keyword}`, {}, (err, data) => {
                    if (err) {
                        showAlertModal('검색 실패');
                        return;
                    }
                    renderAccountTable(data.list || []);
                });
            }

            /* 아이디 중복 체크*/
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

            /* 이메일 중복 체크 */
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
            showAlertModal('중복 값을 확인해주세요.');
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
                showAlertModal('등록을 실패하였습니다.');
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
                showAlertModal('수정을 실패하였습니다.');
                return;
            }
            closeModal('modal-acct-edit');
            load();
        });
    }

    function togglePerm(el, role) {
        const wrapper = el.closest('.perm-toggle');
        const accountId = wrapper.dataset.accountId;

        _ajax('PATCH', `/api/admin/account/${accountId}/adminGrade`, { adminGrade: role }, (err) => {
            if (err) {
                showAlertModal('권한 변경을 실패하였습니다');
                return;
            }

            // 토글 UI 변경
            wrapper.querySelectorAll('.perm-btn').forEach(btn => btn.classList.remove('on'));
            el.classList.add('on');
            wrapper.classList.toggle('super', role === 'SUPER');

            // 권한 텍스트 즉시 변경
            const row = wrapper.closest('tr');
            const gradeCell = row.querySelector('.col-grade');

            gradeCell.innerHTML = `<span class="badge ${role === 'SUPER' ? 'badge-gold' : 'badge-blue'}">${role === 'SUPER' ? '최고관리자' : '일반관리자'}</span>`;
        });
    }

    function updateStatement(adminId, statement) {
        _ajax('PATCH', `/api/admin/account/${adminId}/statement`, {statement}, (err) => {
            if (err) {
                showAlertModal('상태 변경을 실패하였습니다');
                return;
            }
            load();
        });
    }

    function init() {
        load();
        bindEvents();
    }

    return {
        init,
        register,
        update,
        togglePerm,
        updateStatement,
    };
})();


(function () {
    if (document.body.dataset.page !== 'account') return;

    accounts.init();
})();