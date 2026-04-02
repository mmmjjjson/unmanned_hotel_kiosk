package hotel_kiosk.service.admin;

import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.ReservationDTO;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReservationReadService {
    List<ReservationDTO> read();

    List<ReservationDTO> readByCheckIn(String checkIn); // 체크인 날짜 검색
    List<ReservationDTO> readByStatus(String status);   // 상태 검색
    ReservationDTO readByNum(int reservationId);
    List<ReservationDTO> readALLByNum(int reservationId);
    ReservationDTO readByName(String name);
    List<ReservationDTO> readAllByName(String name);

    void modify(ReservationDTO reservationDTO);
    void modifyStatus(int reservationId, String status);

    List<Integer> getAllRoomNumbers();
}
