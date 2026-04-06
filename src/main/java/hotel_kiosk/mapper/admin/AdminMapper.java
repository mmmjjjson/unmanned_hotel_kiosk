package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.admin.Auth;
import org.apache.ibatis.annotations.Mapper;

import java.util.Date;
import java.util.List;

@Mapper
public interface AdminMapper {
    String getTime();
    /* 관리자 인증 */
    // 123
    Auth findByAdminId(String adminId);
}