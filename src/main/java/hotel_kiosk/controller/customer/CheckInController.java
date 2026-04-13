package hotel_kiosk.controller.customer;

import hotel_kiosk.dto.customer.ReservationsDTO;
import hotel_kiosk.service.customer.ReservationIdService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;
import java.util.Optional;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Log4j2
@Controller
@RequiredArgsConstructor
@RequestMapping("/JHotel")
public class CheckInController {

    private final ReservationIdService reservationIdService;

    // 체크인 입력 페이지
    @GetMapping("/checkin")
    public String checkInPage() {
        return "customer/checkin/checkin";
    }

    // 예약 조회 API (fetch 요청)
    @GetMapping("/checkin/search")
    @ResponseBody
    public ResponseEntity<Object> searchReservation(@RequestParam String reservationId) {
        Optional<ReservationsDTO> result = reservationIdService.getOneReservation(reservationId);
        if (result.isPresent()) {
            return ResponseEntity.ok(result.get());
        }
        return ResponseEntity.ok(Collections.emptyMap());
    }

    // 예약 상세 페이지
    @GetMapping("/checkin/reservation_detail")
    public String reservationDetail(@ModelAttribute("reservationId") String reservationId, Model model) {
        Optional<ReservationsDTO> result = reservationIdService.getOneReservation(reservationId);
        if (result.isPresent()) {
            model.addAttribute("reservation", result.get());
        }
        return "customer/checkin/reservation_detail";
    }

    // todo(JHL) @RequestParam 이걸 @PostMapping으로 쓰면 ???
    @PostMapping("/checkin/reservation_detail")
    public String reservationDetail(@RequestParam String reservationId, RedirectAttributes redirectAttributes) {
        redirectAttributes.addFlashAttribute("reservationId",  reservationId);
        return "redirect:/JHotel/checkin/reservation_detail";
    }

    // 재결제 정보 조회
    @GetMapping("/checkin/repay-info")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> getRepayInfo(@RequestParam String reservationId) {
        Map<String, Object> data = reservationIdService.getRepayInfo(reservationId);
        return ResponseEntity.ok(data);
    }

    // 체크인 처리 ("/checkin/do") 추가!
    @PostMapping("/checkin/do")
    @ResponseBody
    public ResponseEntity<String> doCheckIn(
            @RequestParam String reservationId,
            @RequestParam(required = false, defaultValue = "") String parkingNum) {
        reservationIdService.checkIn(reservationId, parkingNum);
        return ResponseEntity.ok("success");
    }
}
