package hotel_kiosk.controller.customer;

import hotel_kiosk.domain.admin.RoomMaster;
import hotel_kiosk.service.customer.OnSiteReservationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.time.LocalDate;
import java.util.List;

@Log4j2
@Controller
@RequestMapping("/onsite")
@RequiredArgsConstructor
public class OnSiteReservationController {
    private final OnSiteReservationService onSiteReservationService;

    @GetMapping("/rooms")
    public List<RoomMaster> getAvailableRooms(LocalDate checkinDate, LocalDate checkoutDate, int regPeople) {
        return onSiteReservationService.getAvailableRooms(checkinDate, checkoutDate, regPeople);
    }
}
