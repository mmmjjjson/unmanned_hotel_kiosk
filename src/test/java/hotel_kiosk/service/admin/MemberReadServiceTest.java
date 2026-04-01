package hotel_kiosk.service.admin;

import hotel_kiosk.dto.customer.MemberDTO;
import hotel_kiosk.dto.customer.ReservationDTO;
import lombok.extern.log4j.Log4j2;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@Log4j2
@SpringBootTest
class MemberReadServiceTest {
    @Autowired
    private MemberReadService memberReadService;

    @Test
    void read() {
        List<MemberDTO> memberDTOS = memberReadService.read();
        for (MemberDTO memberDTO : memberDTOS) {
            log.info(memberDTO);
        }
    }

    @Test
    void readByName() {
        String name = "테스트";
        List<MemberDTO> memberDTOS = memberReadService.readByName(name);
        for (MemberDTO memberDTO : memberDTOS) {
            log.info(memberDTO);
        }
    }

    @Test
    void readByPhone() {
        String phone = "01011111111";
        List<MemberDTO> memberDTOS = memberReadService.readByPhone(phone);
        for (MemberDTO memberDTO : memberDTOS) {
            log.info(memberDTO);
        }
    }

    @Test
    void readByNum() {
        Long num = 34L;
        List<MemberDTO> memberDTOS = memberReadService.readByNum(num);
        for (MemberDTO memberDTO : memberDTOS) {
            log.info(memberDTO);
        }
    }
}