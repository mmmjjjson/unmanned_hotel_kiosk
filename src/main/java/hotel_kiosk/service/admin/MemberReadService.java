package hotel_kiosk.service.admin;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.dto.customer.MemberDTO;

import java.lang.reflect.Member;
import java.util.List;

public interface MemberReadService {
    List<MemberDTO> read();

    MemberDTO find(int id);

    List<MemberDTO> readByName(String name);

    List<MemberDTO> readByPhone(String phone);

    List<MemberDTO> readByNum(Long id);

}
