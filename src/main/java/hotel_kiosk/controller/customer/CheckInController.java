package hotel_kiosk.controller.customer;

import hotel_kiosk.dto.customer.ReservationsDTO;
import hotel_kiosk.service.customer.ReservationIdService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

@Log4j2
@Controller
@RequiredArgsConstructor
@RequestMapping("/customer/checkin")
public class CheckInController {

    private final ReservationIdService reservationIdService;

    // 체크인 입력 페이지
    @GetMapping
    public String checkInPage() {
        return "customer/checkin/checkIn";
    }

    // 예약 조회 API (fetch 요청)
    @GetMapping("/search")
    @ResponseBody
    public ResponseEntity<ReservationsDTO> searchReservation(@RequestParam String reservationId) {
        ReservationsDTO dto = reservationIdService.getOneReservation(reservationId);
        if (dto == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(dto);
    }

    // 예약 상세 페이지
    @GetMapping("/detail")
    public String reservationDetail(@RequestParam String reservationId, Model model) {
        ReservationsDTO dto = reservationIdService.getOneReservation(reservationId);
        model.addAttribute("reservation", dto);
        return "customer/checkin/reservation_detail";
    }
}
