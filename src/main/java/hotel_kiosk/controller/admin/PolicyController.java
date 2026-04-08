package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.admin.OptionsMasterDTO;
import hotel_kiosk.dto.admin.PricingPolicyDTO;
import hotel_kiosk.service.admin.OptionService;
import hotel_kiosk.service.admin.PolicyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@Log4j2
@RestController
@RequestMapping("/admin/policy")
@RequiredArgsConstructor
public class PolicyController {
    private final PolicyService policyService;
    private final OptionService optionService;

    /* 옵션 정책 목록*/
    @GetMapping("/options")
    public List<OptionsMasterDTO> options(Model model) {
        List<OptionsMasterDTO> options = optionService.getAll();
        model.addAttribute("options", options);

        return options;
    }

    /* 옵션 등록 */
    @PostMapping("/options")
    public void add(@RequestBody OptionsMasterDTO optionsMasterDTO) {
        log.info("options add post...");
        optionService.add(optionsMasterDTO);
    }

    /* 옵션 수정 */
    @PutMapping("/options/{optionId}")
    public void modify(
            @PathVariable Long optionId,
            @RequestBody OptionsMasterDTO optionsMasterDTO
    ) {
        log.info("options modify put...");

        /* 수정 처리 */
        optionsMasterDTO.setOptionId(optionId);
        optionService.modify(optionsMasterDTO);
    }

    /* 시즌 정책 목록*/
    @GetMapping("/season")
    public List<PricingPolicyDTO> season(Model model) {
        List<PricingPolicyDTO> season = policyService.getSeasonPolicies();
        model.addAttribute("season", season);

        return season;
    }

    /* 시즌 등록 */
    @PostMapping("/season")
    public void add(@RequestBody PricingPolicyDTO pricingPolicyDTO) {
        log.info("policy add post...");
        policyService.add(pricingPolicyDTO);
    }

    /* 시즌 수정 */
    @PutMapping("/season/{policyId}")
    public void modify(
            @PathVariable Long policyId,
            @RequestBody PricingPolicyDTO pricingPolicyDTO
    ) {
        log.info("policy modify put...");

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
