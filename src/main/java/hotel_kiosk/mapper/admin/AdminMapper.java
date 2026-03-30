package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.admin.Auth;
import hotel_kiosk.domain.admin.RoomMaster;
import hotel_kiosk.domain.admin.RoomStatus;
import hotel_kiosk.domain.admin.Stocks;
import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.admin.RoomMasterDTO;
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