package hotel_kiosk.mapper.customer;

import hotel_kiosk.domain.customer.Reservations;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface ExtendedReservationMapper {
    /* 예약번호 마지막 6자리로 예약 조회 */
    Reservations selectReservationById(@Param("reservation1stId") String reservation1stId,
                                       @Param("reservation2ndId") String reservation2ndId);
}
