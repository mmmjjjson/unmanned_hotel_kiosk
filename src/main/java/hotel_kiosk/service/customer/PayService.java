package hotel_kiosk.service.customer;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.mapper.customer.OnSiteReservationMapper;
import hotel_kiosk.mapper.customer.PayMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.apache.ibatis.annotations.Param;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Log4j2
public class PayService {
    private final PayMapper payMapper;

    /* 회원 조회 */
    public Members getMemberByPhoneAndBirth(String memberPhone, LocalDate memberBirth) {
        return payMapper.selectMemberByPhoneAndBirth(memberPhone, memberBirth);
    }



}
