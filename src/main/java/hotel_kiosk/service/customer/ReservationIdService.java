package hotel_kiosk.service.customer;

import hotel_kiosk.dto.customer.ReservationsDTO;

import java.util.Optional;

public interface ReservationIdService {
    Optional<ReservationsDTO> getOneReservation(String reservationId);

    /* 체크인 처리 */
    void checkIn(String reservationId, String parkingNum);
}