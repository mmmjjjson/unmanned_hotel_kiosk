package hotel_kiosk.service.admin;

public interface AdminAccountService {
    /* 관리자 이메일 존재 여부 */
    boolean existsByEmail(String email);

    /* 최고 관리자 연락처 조회 */
    String findSuperAdminPhone();
}
