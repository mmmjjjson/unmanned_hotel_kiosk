package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.customer.Reservations;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface ReservationReadMapper {
    /* 예약 목록 */
    List<Reservations> findAllReservation();

    /* 예약 조회 */
    List<Reservations> findReservationByCheckin(String checkIn);    // 체크인 날짜
    List<Reservations> findReservationByStatus(String status);     // 상태
    Reservations findReservationByNum(int reservationId);        // 예약번호
    List<Reservations> findAllReservationByNum(int reservationId);        // 예약번호
    Reservations findReservationByName(String name);       // 고객명
    List<Reservations> findAllReservationByName(String name);       // 고객명

    /* 예약 수정 */
    void updateReservation(Reservations reservations);
    /* 예약 상태 수정 */
    void updateReservationStatus(int reservationId, String status);

    List<Integer> findAllRoomNos();
}
