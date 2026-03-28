package hotel_kiosk.service.admin;

import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {
    /* 이메일 인증 코드 발송 */
    @Override
    public void sendVerifyCode(String email, String code) {
        // 실제 구현 (SMTP or 외부 API)
        System.out.println("이메일: " + email + " / 인증코드: " + code);
    }
}
