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

    function init() {
        load();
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