package hotel_kiosk.service.customer;

import hotel_kiosk.dto.customer.ReservationsDTO;

public interface ReservationIdService {
    ReservationsDTO getOneReservation(String reservationId);
}
