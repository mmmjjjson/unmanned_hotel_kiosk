package hotel_kiosk.domain.admin;


import java.time.LocalDateTime;

public class Admin {
    private String admin_id; // '관리자 아이디'
    private String password; // '관리자 비밀번호'
    private String admin_name; // '관리자 이름'
    private String admin_email; // '관리자 이메일'
    private String admin_phone; // '관리자 연락처'
    private String  admin_grade; // '관리자 등급'
    private LocalDateTime last_login; // '마지막 로그인 날짜'
    private String last_login_ip; // '마지막 로그인 IP'
    private LocalDateTime created_at; // '관리자 계정 생성일'
    private String statement; // '관리자 계정 상태'
}
