package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.admin.PricingPolicyDTO;
import hotel_kiosk.service.admin.PolicyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.util.List;

@Controller
@RequestMapping("/admin")
@Log4j2
@RequiredArgsConstructor
public class AdminController {
    private final PolicyService policyService;

    @GetMapping("/dashboard")
    public String dashboard(Model model, Authentication authentication) {
        // 로그인 사용자 정보
        model.addAttribute("adminId", authentication.getName());

        // 권한
        String role = authentication.getAuthorities().iterator().next().getAuthority();
        model.addAttribute("adminRole", role.replace("ROLE_", ""));

        // 메뉴 활성화
        model.addAttribute("currentMenu", "dashboard");

        return "admin/main/dashboard";
    }

    @GetMapping("/room")
    public String room() {
        return "admin/operation/room/room";
    }

    @GetMapping("/customer")
    public String member() {
        return "admin/operation/customer/customer";
    }

    @GetMapping("/reservation")
    public String reservation() {
        return "admin/operation/reservation/reservation";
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
    public String policy(Model model) {
        // 시즌 정책 목록
        List<PricingPolicyDTO> seasons = policyService.getAll();

        model.addAttribute("seasons", seasons);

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