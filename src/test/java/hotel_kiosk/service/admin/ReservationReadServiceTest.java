package hotel_kiosk.service.admin;

import hotel_kiosk.dto.customer.ReservationDTO;
import lombok.extern.log4j.Log4j2;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@Log4j2
@SpringBootTest
class ReservationReadServiceTest {
    @Autowired
    private ReservationReadService reservationReadService;

    @Test
    void read() {
        List<ReservationDTO> reservationDTOS = reservationReadService.read();
        for (ReservationDTO reservationDTO : reservationDTOS) {
            log.info(reservationDTO);
        }
    }

    @Test
    void readByCheckIn() {
        String checkIn = "2026-03-28";
        List<ReservationDTO> reservationDTOS = reservationReadService.readByCheckIn(checkIn);
        for (ReservationDTO reservationDTO : reservationDTOS) {
            log.info(reservationDTO);
        }
    }

    @Test
    void readByStatus() {
        String status = "Reserved";
        List<ReservationDTO> reservationDTOS = reservationReadService.readByStatus(status);
        for (ReservationDTO reservationDTO : reservationDTOS) {
            log.info(reservationDTO);
        }
    }

    @Test
    void readByNum() {
        int num = 35;
        ReservationDTO reservationDTO = reservationReadService.readByNum(num);
        log.info(reservationDTO);
    }

    @Test
    void readByName() {
        String name = "테스트";
        ReservationDTO reservationDTO = reservationReadService.readByName(name);
        log.info(reservationDTO);
    }

    @Test
    void modify() {
        ReservationDTO reservationDTO = ReservationDTO.builder()
                .reservationId(40L)
                .status("Reserved")
                .checkinDate(LocalDate.of(2026, 4, 1))
                .checkoutDate(LocalDate.of(2026, 4, 30))
                .roomNo(1000)
                .build();
        reservationReadService.modify(reservationDTO);
    }
}