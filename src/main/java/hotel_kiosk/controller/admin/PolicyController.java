package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.admin.PricingPolicyDTO;
import hotel_kiosk.service.admin.PolicyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@Log4j2
@RestController
@RequestMapping("/admin/policy")
@RequiredArgsConstructor
public class PolicyController {
    private final PolicyService policyService;

    /* 시즌 등록 */
    @PostMapping
    public void add(@RequestBody PricingPolicyDTO pricingPolicyDTO) {
        log.info("add post...");
        policyService.add(pricingPolicyDTO);
    }

    /* 시즌 수정 */
    @PutMapping("/{policyId}")
    public void modify(
            @PathVariable Long policyId,
            @RequestBody PricingPolicyDTO pricingPolicyDTO
    ) {
        log.info("modify put...");

        /* 수정 처리 */
        pricingPolicyDTO.setPolicyId(policyId);
        policyService.modify(pricingPolicyDTO);
    }

    /* 요일 정책 저장 */
    @PutMapping("/weekly")
    @ResponseBody
    public void updateWeekly(@RequestBody List<PricingPolicyDTO> list) {
        policyService.addWeeklyPolicies(list);
    }

}
