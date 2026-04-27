package hotel_kiosk.controller.customer;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Log4j2
@Controller
@RequiredArgsConstructor
@RequestMapping("/JHotel/ai_chat")
public class AIChatController {
    @GetMapping("")
    public String aiChat() {
        return "customer/ai_service/ai_chat";
    }
}
