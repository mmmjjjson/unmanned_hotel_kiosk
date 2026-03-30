package hotel_kiosk.controller.customer;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Log4j2
@Controller
@RequestMapping("/extended")
@RequiredArgsConstructor
public class ExtendedReservationService {
    @GetMapping("/check_info")
    public String checkInfo() {
        return "/customer/reservation/extended_stay/extended";
    }
}
