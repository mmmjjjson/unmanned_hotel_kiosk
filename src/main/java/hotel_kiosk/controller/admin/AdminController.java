package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.customer.MemberDTO;
import hotel_kiosk.service.admin.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Controller
@RequestMapping("/admin")
@Log4j2
@RequiredArgsConstructor
public class AdminController {
    private final DashboardService dashboardService;
    private final RoomService roomService;
    private final StockService stockService;

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        return "admin/main/dashboard";
    }

    @GetMapping("/room")
    public String room() {
        return "admin/operation/room/room";
    }

    @GetMapping("/account")
    public String account() {
        return "admin/management/user/account";
    }

    @GetMapping("/mypage")
    public String mypage() {
        return "admin/management/user/mypage";
    }

    @GetMapping("/policy")
    public String policy() {
        return "admin/operation/policy/policy";
    }

    @GetMapping("/refund")
    public String refund() {
        return "admin/operation/reservation/refund";
    }

    @GetMapping("/stock")
    public String stock() {
        return "admin/operation/room/stock";
    }

    @GetMapping("/statistic")
    public String statistic() {
        return "admin/management/report/statistic";
    }
}