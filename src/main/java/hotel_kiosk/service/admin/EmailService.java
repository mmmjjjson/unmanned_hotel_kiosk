package hotel_kiosk.service.admin;

public interface EmailService {
    void sendVerifyCode(String email, String code);
}
