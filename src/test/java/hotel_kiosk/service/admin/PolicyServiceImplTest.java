package hotel_kiosk.service.admin;

import hotel_kiosk.dto.admin.PricingPolicyDTO;
import lombok.extern.log4j.Log4j2;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDate;

@Log4j2
@SpringBootTest
class PolicyServiceImplTest {
    @Autowired
    PolicyService policyService;

    @Test
    void add() {
        PricingPolicyDTO pricingPolicyDTO = PricingPolicyDTO.builder()
                .policyName("주말 정책")
                .repeatType("Weekly")
                .repeatValue("1,7")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                .discountRate(1.5)
                .build();

        policyService.add(pricingPolicyDTO);
    }

    @Test
    void getAll() {
        policyService.getAll();
    }

    @Test
    void getOne() {
        Long policyId = 1L;
        policyService.getOne(policyId);
    }

    @Test
    void removeOne() {
        Long policyId = 6L;
        policyService.removeOne(policyId);
    }

    @Test
    void modify() {
        PricingPolicyDTO pricingPolicyDTO = PricingPolicyDTO.builder()
                .policyId(1L)
                .policyName("주말 정책 수정")
                .build();

        policyService.modify(pricingPolicyDTO);
    }
}