package hotel_kiosk.mapper.admin;

import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface DashboardMapper {
    /* 현재 객실 수 */
    int countRoom();

    /* 현재 입실 수 */
    int countCheckin();

    /* 오늘 체크인 수 */
    int countCheckinToday();

    /* 오늘 체크인 예정 수 */
    int countReservationToday();

    /* 예약 현황 수 */
    List<Integer> countReservation();

    /* 재고 경고 수 */
    int countStockWarning();
}
