package hotel_kiosk.mapper.admin;

import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface AuthMapper {
    /* 관리자 이메일 존재 여부 */
    int existsByEmail(String email);

    /* 최고 관리자 연락처 조회 */
    String findSuperAdminPhone();
}
