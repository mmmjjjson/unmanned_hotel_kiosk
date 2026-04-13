package hotel_kiosk.service.customer;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.dto.customer.MembersPointDTO;
import hotel_kiosk.dto.customer.PaymentsDTO;
import hotel_kiosk.dto.customer.TossLogDTO;
import hotel_kiosk.mapper.customer.PayMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Log4j2
public class PayService {
    private final PayMapper payMapper;

    // application.properties 내 토스키 자동 주입.
    @Value("${my.toss.widgetSecretKey}")
    private String tossSecretKey;

    /* 회원 조회 */
    public Members getMemberByPhoneAndBirth(String memberPhone, LocalDate memberBirth) {
        return payMapper.selectMemberByPhoneAndBirth(memberPhone, memberBirth);
    }

    /* 토스 결제 */
    public void confirmTossPayment(String paymentKey, String orderId, Long amount, String reservationId, int roomPrice,
                                   int optionCharge, int pointAmount, String memberPhone) {

        // 1. 시크릿 키 Base64 인코딩 토스 뒤에 ":" 필수 !
        String encoded = Base64.getEncoder().encodeToString((tossSecretKey + ":").getBytes());

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Basic " + encoded);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "paymentKey", paymentKey,
                "orderId", orderId,
                "amount", amount
        );

        // 2. 토스 승인 API 호출
        RestTemplate restTemplate = new RestTemplate();
        ResponseEntity<Map> response;
        try {
            response = restTemplate.postForEntity(
                    "https://api.tosspayments.com/v1/payments/confirm", new HttpEntity<>(body, headers), Map.class
            );
        } catch (Exception e) {
            log.error("토스 승인 실패: {}", e.getMessage());
            throw new RuntimeException("토스 결제 승인 실패: " + e.getMessage());
        }

        Map<String, Object> tossResult = response.getBody();
        log.info("토스 승인 응답: {}", tossResult);

        // 3. payments INSERT
        // 카드 승인번호: 토스페이(간편결제)는 card 객체가 없을 수 있으므로 방어 처리함.
        String approvalNo = "";
        if (tossResult != null && tossResult.containsKey("card") && tossResult.get("card") != null) {
            Object approveNoObj = ((Map<?,?>) tossResult.get("card")).get("approveNo");
            approvalNo = approveNoObj != null ? String.valueOf(approveNoObj) : "";
        }

        PaymentsDTO paymentsDTO = PaymentsDTO.builder()
                .reservationId(reservationId)
                .payMethod("pay")
                .approvalNo(approvalNo)
                .roomPrice(roomPrice)
                .pointAmount(pointAmount)
                .optionCharge(optionCharge)
                .totalCharge(amount.intValue())
                .smsStatus("sending")
                .payStatus("Success")
                .tossKey(paymentKey)
                .build();

        payMapper.insertPayment(paymentsDTO);
        log.info("payments INSERT 완료, paymentId={}", paymentsDTO.getPaymentId());

        // 4. toss_log INSERT
        TossLogDTO tossLogDTO = TossLogDTO.builder()
                .paymentId(paymentsDTO.getPaymentId())
                .paymentKey(paymentKey)
                .resultCode("Success")
                .resultMessage("Success")
                .logContent(tossResult != null ? tossResult.toString() : "")
                .build();

        payMapper.insertTossLog(tossLogDTO);

        // 5. reservations 테이블 pay_status 칼럼 -> Success 변경
        Long idx = payMapper.selectIdxByReservationId(reservationId);
        payMapper.updateReservationStatus(idx, "Success");
        log.info("예약 idx={} pay_status 업데이트 완료", idx);

        // 6. 포인트 차감
        if (pointAmount > 0 && memberPhone != null && !memberPhone.isBlank()) {
            payMapper.updateMemberPoint(memberPhone, pointAmount);
            log.info("포인트 차감 완료 - memberPhone={}, pointAmount={}", memberPhone, pointAmount);

            Long memberNo =  payMapper.selectMemberNoByPhone(memberPhone);
            MembersPointDTO membersPointDTO = MembersPointDTO.builder()
                    .memberNo(memberNo)
                    .idx(idx)
                    .earning(0)
                    .usingPoint(pointAmount)
                    .build();
            payMapper.insertMemberPoint(membersPointDTO);
        }
    }

    /* 카드 결제 */
    public void cardPayment(String reservationId, int roomPrice, int optionCharge,
                            int pointAmount, int totalCharge, String memberPhone) {
        // 1. payments INSERT
        PaymentsDTO paymentsDTO = PaymentsDTO.builder()
                .reservationId(reservationId)
                .payMethod("card")
                .approvalNo(reservationId)
                .roomPrice(roomPrice)
                .optionCharge(optionCharge)
                .pointAmount(pointAmount)
                .totalCharge(totalCharge)
                .smsStatus("sending")
                .payStatus("Success")
                .tossKey(null)
                .build();

        payMapper.insertPayment(paymentsDTO);

        // 2. reservations 테이블 pay_status 칼럼 -> Success 변경
        Long idx = payMapper.selectIdxByReservationId(reservationId);
        payMapper.updateReservationStatus(idx, "Success");

        // 3. 포인트 차감
        if (pointAmount > 0 && memberPhone != null && !memberPhone.isBlank()) {
            payMapper.updateMemberPoint(memberPhone, pointAmount);

            Long memberNo =  payMapper.selectMemberNoByPhone(memberPhone);
            MembersPointDTO membersPointDTO = MembersPointDTO.builder()
                    .memberNo(memberNo)
                    .idx(idx)
                    .earning(0)
                    .usingPoint(pointAmount)
                    .build();
            payMapper.insertMemberPoint(membersPointDTO);
        }
    }
}
