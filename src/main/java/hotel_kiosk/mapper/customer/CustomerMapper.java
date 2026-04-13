package hotel_kiosk.mapper.customer;

import hotel_kiosk.domain.admin.InformBoard;
import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.ReservationsDTO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CustomerMapper {
    List<InformBoard> selectAllInformBoard();

    /* 예약 조회 */
    ReservationsDTO selectOneReservation(String reservationId);
    Members selectOneMember(Long memberNo);

    /* 체크인 처리 */
    void checkIn(@Param("reservationId") String reservationId,
                 @Param("parkingNum") String parkingNum);
}