package hotel_kiosk.controller.customer;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.service.customer.PayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.cglib.core.Local;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@Log4j2
@Controller
@RequestMapping("/pay")
@RequiredArgsConstructor
public class PayController {
    // todo!!!! 작업할 때 주의할 것) 어느 페이지에서 넘어왔는지 sessionStroage에 paySource 저장해둘 것
    // => ex. sessionStorage.setItem('paySource', 'onsite')
    // pay로 넘어올 예정인 페이지들 : /onsite/final_check, /checkin (미정), /extended_stay (미정)

    private final PayService payService;

    @GetMapping
    public String pay() {
        log.info("pay get...");
        return "customer/pay";
    }

    @PostMapping
    @ResponseBody
    public ResponseEntity<Members> getMember(@RequestBody Map<String, String> request) {
        log.info("pay post...");
        String memberPhone = request.get("memberPhone");
        LocalDate memberBirth = LocalDate.parse(request.get("memberBirth"));
        Members member = payService.getMemberByPhoneAndBirth(memberPhone, memberBirth);

        if (member == null) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.ok(member);
    }
}
