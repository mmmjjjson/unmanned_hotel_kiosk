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
    private final ReservationReadService reservationReadService;
    private final MemberReadService memberReadService;

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        return "admin/main/dashboard";
    }

    @GetMapping("/room")
    public String room() {
        return "admin/operation/room/room";
    }

    @GetMapping("/customer")
    public String member(Model model) {
        log.info("member...");
        List<MemberDTO> memberDTOList = memberReadService.read();
        log.info(memberDTOList);
        model.addAttribute("customers", memberDTOList);
        return "admin/operation/customer/customer";
    }

    @GetMapping("/customer/{memberNo}")
    @ResponseBody
    public ResponseEntity<MemberDTO> getMember(@PathVariable int memberNo) {
        log.info(memberNo);
        return ResponseEntity.ok(memberReadService.find(memberNo));
    }

    @GetMapping("/customer/search")
    @ResponseBody
    public ResponseEntity<List<MemberDTO>> searchCustomer(@RequestParam String keyword) {

        log.info("검색 keyword: " + keyword);

        List<MemberDTO> result = new ArrayList<>();

        // 1. 이름 검색
        List<MemberDTO> byName = memberReadService.readByName(keyword);
        if (byName != null && !byName.isEmpty()) {
            result.addAll(byName);
            log.info("name: " + result);
        }


        // 2. 전화 검색
        List<MemberDTO> byPhone = memberReadService.readByPhone(keyword);
        if (byPhone != null && !byPhone.isEmpty()) {
            result.addAll(byPhone);
            log.info("phone: " + result);
        }

        // 3. 번호 검색 (숫자일 때만)
        try {
            Long id = Long.parseLong(keyword);
            List<MemberDTO> byId = memberReadService.readByNum(id);
            if(byId != null & !Objects.requireNonNull(byId).isEmpty()) {
                result.addAll(byId);
                log.info("id: " + result);
            }
        } catch (NumberFormatException e) {
            // 숫자 아니면 무시
        }

        return ResponseEntity.ok(
                result.stream()
                        .distinct()
                        .toList()
        );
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