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
            const phoneInput = document.getElementById('phone-input');

            if (emailInput) {
                emailInput.addEventListener('input', () => {
                    emailVerified = false;
                });
            }

            if (phoneInput) {
                phoneInput.addEventListener('input', () => {
                    emailVerified = false;
                });
            }
        });
    }

    let resendSeconds = 60;
    let resendTimer = null;

    function sendEmailVerify() {
        const email = document.getElementById('email-input').value.trim();
        const btn = document.getElementById('btn-send-verify');

        if (!email) {
            showAlertModal('이메일을 입력해주세요.');
            return;
        }

        document.getElementById('verify-code').value = '';
        document.getElementById('verify-timer').textContent = '';

        _ajax('POST', '/api/admin/email/verify', {email}, (err, res) => {
            if (err || !res.success) {
                showAlertModal(res?.message || '인증번호 발송을 실패하였습니다');
                return;
            }

            emailVerified = false;

            document.getElementById('verify-email-display').value = email;
            openModal('modal-email-verify');

            startTimer();          // 인증번호 5분 타이머
            startResendTimer(btn); // 재전송 타이머
        });
    }

    function startResendTimer(btn) {
        stopResendTimer();

        resendSeconds = 60;
        btn.disabled = true;

        updateResendText(btn);

        resendTimer = setInterval(() => {
            resendSeconds--;
            updateResendText(btn);

            if (resendSeconds <= 0) {
                stopResendTimer();
                btn.disabled = false;
                btn.textContent = '인증번호 재전송';
            }
        }, 1000);
    }

    function bindPasswordValidation() {
        const newPwInput = document.getElementById('new-pw');
        const confirmPwInput = document.getElementById('confirm-pw');

        const pwMsg = document.getElementById('pw-msg');
        const confirmMsg = document.getElementById('pw-confirm-msg');

        if (!newPwInput || !confirmPwInput) return;

        const pwRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

        // 새 비밀번호 형식 체크
        newPwInput.addEventListener('keyup', () => {
            const pw = newPwInput.value.trim();

            if (!pw) {
                pwMsg.textContent = '';
                pwMsg.className = 'form-msg';
                return;
            }

            if (!pwRegex.test(pw)) {
                pwMsg.textContent = '영문, 숫자, 특수문자 포함 8자 이상이어야 합니다.';
                pwMsg.className = 'form-msg error';
            } else {
                pwMsg.textContent = '사용 가능한 비밀번호입니다';
                pwMsg.className = 'form-msg success';
            }
        });

        // 비밀번호 확인 체크
        confirmPwInput.addEventListener('keyup', () => {
            const pw = newPwInput.value.trim();
            const confirmPw = confirmPwInput.value.trim();

            if (!confirmPw) {
                confirmMsg.textContent = '';
                confirmMsg.className = 'form-msg';
                return;
            }

            if (pw !== confirmPw) {
                confirmMsg.textContent = '비밀번호가 일치하지 않습니다';
                confirmMsg.className = 'form-msg error';
            } else {
                confirmMsg.textContent = '비밀번호가 일치합니다';
                confirmMsg.className = 'form-msg success';
            }
        });
    }

    function updateResendText(btn) {
        btn.textContent = `재전송 (${resendSeconds}초)`;
    }

    function stopResendTimer() {
        if (resendTimer) {
            clearInterval(resendTimer);
            resendTimer = null;
        }
    }

    function checkEmailDuplicate(email) {
        return axios.get(`/api/admin/account/check?type=email&value=${email}`);
    }

    function confirmEmailVerify() {
        const email = document.getElementById('verify-email-display').value;
        const phone = document.getElementById('phone-input').value;
        const code = document.getElementById('verify-code').value.trim();
        const btn = document.getElementById('btn-send-verify');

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
            stopResendTimer();

            document.getElementById('verify-code').value = '';

            if (btn) {
                btn.disabled = false;
                btn.textContent = '인증번호 발송';
            }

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

    async function submitMypage() {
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

        // 변경 없으면 종료
        if (!isAnyChanged) {
            showAlertModal('변경된 내용이 없습니다.');
            return;
        }

        // 하나라도 변경 시 이메일 인증 필수
        if (isAnyChanged && (!emailVerified || email !== originalEmail)) {
            openModal('modal-mypage-unverified');
            return;
        }

        // 이메일 중복 검증
        if (isEmailChanged) {
            const res = await checkEmailDuplicate(email);

            if (res.data.exists) {
                showAlertModal('이미 사용 중인 이메일입니다.');
                return;
            }
        }

        const pwRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

        // 비밀번호 검증
        if (newPw) {
            if (!pwRegex.test(newPw)) {
                showAlertModal('비밀번호는 영문, 숫자, 특수문자 포함 8자 이상이어야 합니다.');
                return;
            }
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

                    document.getElementById('current-pw').value = '';
                    document.getElementById('new-pw').value = '';
                    document.getElementById('confirm-pw').value = '';
                    openModal('modal-mypage-done');
                });
            } else {
                emailVerified = false;
                openModal('modal-mypage-done');
            }
        });
    }

    function init() {
        load();
        bindPasswordValidation();
    }

    return {
        init,
        load,
        sendEmailVerify,
        confirmEmailVerify,
        submitMypage
    };

})();

(function () {
    if (document.body.dataset.page !== 'mypage') return;
    mypage.init();
})();