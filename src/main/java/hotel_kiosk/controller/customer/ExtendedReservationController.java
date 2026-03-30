package hotel_kiosk.controller.customer;

import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.service.customer.ExtendedReservationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Log4j2
@Controller
@RequestMapping("/extended")
@RequiredArgsConstructor
public class ExtendedReservationController {
    private final ExtendedReservationService extendedReservationService;

    @GetMapping("/check_info")
    public String checkInfo(String reservation1stId, String reservation2ndId,
                            Model model) {
        Reservations reservation = extendedReservationService.getReservationById(reservation1stId, reservation2ndId);
        model.addAttribute("reservation", reservation);
        return "/customer/reservation/extended_stay/extended";
    }

    @GetMapping("/available")
    public String checkAvailable() {
        return "/customer/reservation/extended_stay/check_extended";
    }
}
