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

                <td>
                    <span class="badge ${a.adminGrade === 'SUPER' ? 'badge-gold' : 'badge-blue'}">
                        ${a.adminGrade === 'SUPER' ? '최고관리자' : '일반관리자'}
                    </span>
                </td>

                <td>
                    <span class="badge ${
            a.statement === 'Working' ? 'badge-green' :
                a.statement === 'Locked' ? 'badge-red' : 'badge-gray'}">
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
                    <button onclick="accounts.updatePermission('${a.adminId}','SUPER')">최고</button>
                    <button onclick="accounts.updatePermission('${a.adminId}','GENERAL')">일반</button>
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

    function updatePermission(adminId, adminGrade) {
        _ajax('PATCH', `/api/admin/account/${adminId}/adminGrade`, {adminGrade}, (err) => {
            if (err) {
                showAlertModal('권한 변경을 실패하였습니다');
                return;
            }
            load();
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

    return {
        load,
        register,
        update,
        updatePermission,
        updateStatement,
        bindEvents
    };
})();

/* ═══════════════════════════════════════════════
   mypage.js
══════════════════════════════════════════════ */
const mypage = (() => {
    let originalEmail = '';
    let originalPhone = '';
    let emailVerified = false;
    let timerInterval = null;
    let remainSeconds = 300;

    function load() {

        originalEmail = document.getElementById('email-input')?.value || '';
        originalPhone = document.getElementById('phone-input')?.value || '';

        console.log('originalEmail:', originalEmail);

        _ajax('GET', '/api/admin/mypage', {}, (err, data) => {
            if (err) {
                showAlertModal('목록 조회를 실패하였습니다');
                return;
            }

            const emailInput = document.getElementById('email-input');

            if (emailInput) {
                emailInput.addEventListener('input', () => {
                    emailVerified = false;
                });
            }
        });
    }

    function sendEmailVerify() {
        const email = document.getElementById('email-input').value.trim();

        if (!email) {
            showAlertModal('이메일을 입력해주세요.');
            return;
        }

        _ajax('POST', '/api/admin/email/verify', {email}, (err, res) => {
            if (err || !res.success) {
                showAlertModal(res?.message || '인증번호 발송을 실패하였습니다');
                return;
            }

            emailVerified = false;

            document.getElementById('verify-email-display').value = email;
            openModal('modal-email-verify');

            startTimer();
        });
    }

    function confirmEmailVerify() {
        const email = document.getElementById('verify-email-display').value;
        const phone = document.getElementById('phone-input').value;
        const code = document.getElementById('verify-code').value.trim();

        if (!code) {
            showAlertModal('인증번호를 입력해주세요.');
            return;
        }

        _ajax('POST', '/api/admin/email/verify/confirm', {email, code}, (err, res) => {
            if (err || !res.success) {
                showAlertModal(res?.message || '인증을 실패하였습니다');
                return;
            }

            emailVerified = true;

            // 기준값 업데이트
            originalEmail = email;
            originalPhone = phone;

            stopTimer();
            closeModal('modal-email-verify');

            showAlertModal('이메일 인증을 완료하였습니다');
        });
    }

    function startTimer() {
        stopTimer();
        remainSeconds = 300;
        updateTimerText();

        timerInterval = setInterval(() => {
            remainSeconds--;
            updateTimerText();

            if (remainSeconds <= 0) {
                stopTimer();
                showAlertModal('인증 시간이 만료되었습니다.');
            }
        }, 1000);
    }

    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function updateTimerText() {
        const el = document.getElementById('verify-timer');
        if (!el) return;

        const min = String(Math.floor(remainSeconds / 60)).padStart(2, '0');
        const sec = String(remainSeconds % 60).padStart(2, '0');

        el.textContent = `남은 시간 ${min}:${sec}`;
    }

    function submitMypage() {
        const email = document.getElementById('email-input').value.trim();
        const phone = document.getElementById('phone-input').value.trim();

        const currentPw = document.getElementById('current-pw').value;
        const newPw = document.getElementById('new-pw').value;
        const confirmPw = document.getElementById('confirm-pw').value;

        // 변경 여부 체크
        const isEmailChanged = email !== originalEmail;
        const isPhoneChanged = phone !== originalPhone;
        const isPasswordChanged = !!newPw;

        const isAnyChanged = isEmailChanged || isPhoneChanged || isPasswordChanged;

        if (!isAnyChanged) {
            showAlertModal('변경된 내용이 없습니다.');
            return;
        }

        // 하나라도 변경 시 이메일 인증 필수
        if (isAnyChanged && !emailVerified) {
            openModal('modal-mypage-unverified');
            return;
        }

        // 비밀번호 검증
        if (newPw) {
            if (!currentPw) {
                showAlertModal('현재 비밀번호를 입력해주세요.');
                return;
            }
            if (newPw !== confirmPw) {
                showAlertModal('비밀번호가 일치하지 않습니다.');
                return;
            }
        }

        // 기본 정보 수정
        _ajax('PUT', '/api/admin/mypage', {
            adminEmail: email,
            adminPhone: phone
        }, (err) => {
            if (err) {
                showAlertModal('정보 수정을 실패하였습니다');
                return;
            }

            // 비밀번호 변경
            if (newPw) {
                _ajax('PATCH', '/api/admin/mypage/password', {
                    currentPassword: currentPw,
                    newPassword: newPw
                }, (err2) => {
                    if (err2) {
                        showAlertModal('비밀번호 변경을 실패하였습니다');
                        return;
                    }
                    openModal('modal-mypage-done');
                });
            } else {
                openModal('modal-mypage-done');
            }
        });
    }

    return {
        load,
        sendEmailVerify,
        confirmEmailVerify,
        submitMypage
    };

})();