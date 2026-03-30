package hotel_kiosk.service.admin;

import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.ReservationDTO;

import java.util.List;

public interface ReservationReadService {
    List<ReservationDTO> read();

    List<ReservationDTO> readByCheckIn(String checkIn);
    List<ReservationDTO> readByStatus(String status);
    ReservationDTO readByNum(int reservationId);
    ReservationDTO readByName(String name);

    void modify(ReservationDTO reservationDTO);
}
