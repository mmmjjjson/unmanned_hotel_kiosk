package hotel_kiosk.service.customer;

import lombok.extern.log4j.Log4j2;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@Log4j2
@SpringBootTest
class ExtendedReservationServiceTest {
    @Autowired
    private ExtendedReservationService extendedReservationService;

    @Test
    void testGetReservation() {
        String reservation1stId = "260328";
        String reservation2ndId = "699318";
        log.info(extendedReservationService.getReservationById(reservation1stId, reservation2ndId));
    }
}