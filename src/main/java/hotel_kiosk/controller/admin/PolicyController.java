package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.admin.PricingPolicyDTO;
import hotel_kiosk.service.admin.PolicyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;


@Log4j2
@RestController
@RequestMapping("/api/admin/policy")
@RequiredArgsConstructor
public class PolicyController {
    private final PolicyService policyService;

    @PostMapping
    public void add(@RequestBody PricingPolicyDTO pricingPolicyDTO) {
        log.info("add post...");
        policyService.add(pricingPolicyDTO);
    }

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
}
