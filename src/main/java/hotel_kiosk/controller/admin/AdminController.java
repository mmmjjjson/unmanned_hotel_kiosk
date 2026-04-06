package hotel_kiosk.controller.admin;

import hotel_kiosk.domain.admin.Admin;
import hotel_kiosk.dto.admin.AdminDTO;
import hotel_kiosk.dto.admin.PricingPolicyDTO;
import hotel_kiosk.service.admin.AdminService;
import hotel_kiosk.service.admin.PolicyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/admin")
@Log4j2
@RequiredArgsConstructor
public class AdminController {
    private final PolicyService policyService;
    private final AdminService adminService;

//    @GetMapping("/dashboard")
//    public String dashboard(Model model, Authentication authentication) {
//        // 로그인 사용자 정보
//        model.addAttribute("adminId", authentication.getName());
//
//        // 메뉴 활성화
//        model.addAttribute("currentMenu", "dashboard");
//
//        return "admin/main/dashboard";
//    }

//    @GetMapping("/room")
//    public String room() {
//        return "admin/operation/room/room";
//    }

//    @GetMapping("/customer")
//    public String member() {
//        return "admin/operation/customer/customer";
//    }

//    @GetMapping("/reservation")
//    public String reservation() {
//        return "admin/operation/reservation/reservation";
//    }

    @GetMapping("/account")
    public String account() {
        return "admin/management/user/account";
    }

    @GetMapping("/mypage")
    public String mypage(
            Model model,
            Authentication authentication
    ) {
        User user = (User) authentication.getPrincipal();

        String adminId = user.getUsername();

        AdminDTO admin = adminService.getOne(adminId);

        log.info(admin);

        model.addAttribute("auth", admin);

        return "admin/management/user/mypage";
    }

    @GetMapping("/policy")
    public String policy(Model model) {
        // 시즌 정책 목록
        List<PricingPolicyDTO> seasons = policyService.getAll();
        model.addAttribute("seasons", seasons);

        // 요일 정책 목록
        List<PricingPolicyDTO> weekly = policyService.getWeeklyPolicies();

        Map<Integer, Double> weekdayMap = new HashMap<>();

        // 기본값 0 세팅
        for (int i = 1; i <= 7; i++) {
            weekdayMap.put(i, 0.0);
        }

        // DB 저장
        for (PricingPolicyDTO p : weekly) {

            if (p.getRepeatValue() == null) continue;

            String[] days = p.getRepeatValue().split(",");

            for (String d : days) {

                int day = Integer.parseInt(d);

                // 이미 정책이 존재하면 최신 정책 유지
                if (weekdayMap.get(day) != 0.0) continue;

                // 최신 정책 기준으로 덮어쓰기
                weekdayMap.put(day, p.getDiscountRate());
            }
        }

        model.addAttribute("weekdayMap", weekdayMap);

        return "admin/operation/policy/policy";
    }

    @GetMapping("/refund")
    public String refund() {
        return "admin/operation/reservation/refund";
    }

//    @GetMapping("/stock")
//    public String stock() {
//        return "admin/operation/room/stock";
//    }

    @GetMapping("/statistic")
    public String statistic() {
        return "admin/management/report/statistic";
    }
}