package hotel_kiosk.controller.customer;

import hotel_kiosk.domain.admin.RoomMaster;
import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.AvailableRoomForExtendedDTO;
import hotel_kiosk.dto.customer.RoomSearchRequestDTO;
import hotel_kiosk.service.customer.ExtendedReservationService;
import hotel_kiosk.service.customer.OnSiteReservationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.apache.coyote.Response;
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
    private final OnSiteReservationService onSiteReservationService;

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
        log.info("============ post getDetail... ============");

        String reservationId = request.get("reservationId");
        List<AvailableRoomForExtendedDTO> reservationDetail = extendedReservationService.getReservationDetail(reservationId);

        if (reservationDetail == null || reservationDetail.isEmpty()) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.ok(reservationDetail);
    }

    @GetMapping("/set_checkoutDate")
    public String setCheckoutDate() {
        return "/customer/reservation/extended_stay/set_checkout";
    }

    @PostMapping("/set_checkoutDate")
    @ResponseBody
    public ResponseEntity<Integer> checkAvailability(@RequestBody Map<String, Object> params) {
        log.info("연장 가능 여부 확인");
        String reservationId = (String) params.get("reservationId");
        Integer roomNo = (Integer) params.get("roomNo");
        LocalDate checkinDate = LocalDate.parse((String) params.get("checkinDate"));
        LocalDate checkoutDate = LocalDate.parse((String) params.get("checkoutDate"));
        String status = (String) params.get("status");

        Reservations reservation = Reservations.builder()
                .reservationId(reservationId)
                .roomNo(roomNo)
                .checkinDate(checkinDate)
                .checkoutDate(checkoutDate)
                .status(status).build();
        int count = extendedReservationService.getAvailableRoom(reservation);
        return ResponseEntity.ok(count);
    }
}
