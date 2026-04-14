package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.customer.MemberDTO;
import hotel_kiosk.service.admin.MemberReadService;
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
@RequestMapping("/admin/customer")
@Log4j2
@RequiredArgsConstructor
public class CustomerController {
    private final MemberReadService memberReadService;

    @GetMapping
    public String member(Model model) {
        log.info("member...");
        List<MemberDTO> memberDTOList = memberReadService.read();
        log.info(memberDTOList);
        model.addAttribute("customers", memberDTOList);
        return "admin/operation/customer/customer";
    }

    @GetMapping("/{memberNo}")
    @ResponseBody
    public ResponseEntity<MemberDTO> getMember(@PathVariable int memberNo) {
        log.info("memberGet......");
        log.info(memberNo);
        return ResponseEntity.ok(memberReadService.find(memberNo));
    }

    @GetMapping("/search")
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

}
