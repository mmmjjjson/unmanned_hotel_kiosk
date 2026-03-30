package hotel_kiosk.service.customer;

import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.mapper.customer.ExtendedReservationMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ExtendedReservationService {
    private final ExtendedReservationMapper extendedReservationMapper;

    public Reservations getReservationById(String reservation1stId, String reservation2ndId) {
        return extendedReservationMapper.selectReservationById(reservation1stId, reservation2ndId);
    }
}
