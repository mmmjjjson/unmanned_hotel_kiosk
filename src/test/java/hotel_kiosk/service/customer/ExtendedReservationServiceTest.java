package hotel_kiosk.service.customer;

import hotel_kiosk.dto.customer.AvailableRoomForExtendedDTO;
import lombok.extern.log4j.Log4j2;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@Log4j2
@SpringBootTest
class ExtendedReservationServiceTest {
    @Autowired
    private ExtendedReservationService extendedReservationService;

    @Test
    void testGetReservation() {
        String reservationId = "260328-699318";
        log.info(extendedReservationService.getReservationById(reservationId));
    }

    @Test
    void testGetDetail() {
        String reservationId = "260328-699318";
        List<AvailableRoomForExtendedDTO> result = extendedReservationService.getReservationDetail(reservationId);
        for (AvailableRoomForExtendedDTO dto : result) {
            log.info(dto);
        }
    }
}