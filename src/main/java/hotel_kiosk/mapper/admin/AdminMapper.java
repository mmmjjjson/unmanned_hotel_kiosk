package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.admin.Auth;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface AdminMapper {
    /* 관리자 인증 */
    // 123
    Auth findByAdminId(String adminId);
}