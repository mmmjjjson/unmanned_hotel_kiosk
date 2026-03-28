package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.admin.Admin;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface AdminMapper {
    /* 관리자 계정 생성 */
    void insert (Admin admin);

    /* 관리자 계정 목록 */
    List<Admin> selectAll ();

    /* 관리자 계정 조회 */
    Admin selectOne (String adminId);

    /* 관리자 계정 수정 (비밀번호, 연락처) */
    void update (Admin admin);

    /* 관리자 인증 */
    Admin findByAdminId(String adminId);
}