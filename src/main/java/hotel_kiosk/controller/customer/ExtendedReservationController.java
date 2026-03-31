package hotel_kiosk.controller.customer;

import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.AvailableRoomForExtendedDTO;
import hotel_kiosk.service.customer.ExtendedReservationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.cglib.core.Local;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Log4j2
@Controller
@RequestMapping("/extended")
@RequiredArgsConstructor
public class ExtendedReservationController {
    private final ExtendedReservationService extendedReservationService;

    @GetMapping("/check_info")
    public String checkInfo() {
        log.info("============ get checkInfo... ============");
        return "/customer/reservation/extended_stay/extended";
    }

    @PostMapping("/check_info")
    @ResponseBody
    public ResponseEntity<Reservations> getInfo(@RequestBody Map<String, String> request) {
        log.info("============ post getInfo... ============");

        String reservationId = request.get("reservationId");
        Reservations reservation = extendedReservationService.getReservationById(reservationId);

        if (reservation == null) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.ok(reservation);
    }

    @GetMapping("/available")
    public String checkAvailable() {
        log.info("============ get checkAvailable... ============");
        return "/customer/reservation/extended_stay/check_extended";
    }

    @PostMapping("/available")
    @ResponseBody
    public ResponseEntity<List<AvailableRoomForExtendedDTO>> getDetail(@RequestBody Map<String, String> request) {
        log.info("============ get getDetail... ============");

        String reservationId = request.get("reservationId");
        List<AvailableRoomForExtendedDTO> reservationDetail = extendedReservationService.getReservationDetail(reservationId);

        if (reservationDetail == null) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.ok(reservationDetail);
    }
}
