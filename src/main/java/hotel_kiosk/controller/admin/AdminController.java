package hotel_kiosk.controller.admin;

import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/admin")
@Log4j2
public class AdminController {
    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        return "admin/dashboard";
    }

    @GetMapping("/room")
    public String room() {
        return "admin/room";
    }

    @GetMapping("/customer")
    public String member() {
        return "admin/customer";
    }

    @GetMapping("/reservation")
    public String reservation() {
        return "admin/reservation";
    }

    @GetMapping("/account")
    public String account() {
        log.info("1234");
        return "admin/account";
    }

    @GetMapping("/mypage")
    public String mypage() {
        return "admin/mypage";
    }

    @GetMapping("/policy")
    public String policy() {
        return "admin/policy";
    }

    @GetMapping("/refund")
    public String refund() {
        return "admin/refund";
    }

    @GetMapping("/stock")
    public String stock() {
        return "admin/stock";
    }

    @GetMapping("/statistic")
    public String statistic() {
        return "admin/statistic";
    }
}