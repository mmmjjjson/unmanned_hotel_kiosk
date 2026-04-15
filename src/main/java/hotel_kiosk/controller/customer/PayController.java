package hotel_kiosk.controller.customer;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.service.customer.PayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Map;

@Log4j2
@Controller
@RequestMapping("/JHotel/pay")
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

    // 토스 결제(성공)
    // todo(JHL) PostMapping은 안되나?!
    @GetMapping("/toss/success")
    public String tossSuccess(@RequestParam String paymentKey, @RequestParam String orderId,
                              @RequestParam Long amount, @RequestParam String reservationId,
                              @RequestParam int roomPrice, @RequestParam int optionCharge,
                              @RequestParam int pointAmount,
                              @RequestParam(required = false, defaultValue = "") String memberPhone,
                              Model model) {
        log.info("toss success - paymentKey={}, orderId={}, amount={}", paymentKey, orderId, amount);

        try {
            payService.confirmTossPayment(paymentKey, orderId, amount, reservationId, roomPrice, optionCharge, pointAmount,  memberPhone);
            model.addAttribute("amount", amount);
            model.addAttribute("orderId", orderId);
            return "customer/pay_complete";
        } catch (Exception e) {
            log.error("결제 승인 중 오류: {}", e.getMessage());
            String encodedMessage = URLEncoder.encode(e.getMessage() != null ? e.getMessage() : "알 수 없는 오류", StandardCharsets.UTF_8);
            return "redirect:/JHotel/pay/toss/fail?code=CONFIRM_ERROR&message=" + encodedMessage;
        }
    }

    // 토스 결제(실패)
    @GetMapping("/toss/fail")
    public String tossFail(@RequestParam(required = false) String code,
                           @RequestParam(required = false) String message,
                           Model model) {
        log.info("toss fail - code={}, message={}", code, message);
        model.addAttribute("code", code);
        model.addAttribute("message", message);
        return "customer/pay_fail";
    }

    // 카드 결제
    @PostMapping("/card")
    @ResponseBody
    public ResponseEntity<String> cardPay(@RequestBody Map<String, Object> request) {
        String reservationId = (String) request.get("reservationId");
        int roomPrice    = ((Number) request.get("roomPrice")).intValue();
        int optionCharge = ((Number) request.get("optionCharge")).intValue();
        int pointAmount  = ((Number) request.get("pointAmount")).intValue();
        int totalCharge  = ((Number) request.get("totalCharge")).intValue();
        String memberPhone = (String) request.getOrDefault("memberPhone", "");

        payService.cardPayment(reservationId, roomPrice, optionCharge, pointAmount, totalCharge, memberPhone);
        return ResponseEntity.ok("success");
    }
}
