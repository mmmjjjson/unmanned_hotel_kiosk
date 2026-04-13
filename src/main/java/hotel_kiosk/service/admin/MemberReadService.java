package hotel_kiosk.service.admin;

import hotel_kiosk.dto.customer.MemberDTO;

import java.util.List;

public interface MemberReadService {
    List<MemberDTO> read();

    MemberDTO find(int id);

    List<MemberDTO> readByName(String name);

    List<MemberDTO> readByPhone(String phone);

    List<MemberDTO> readByNum(Long id);

    /* 포인트 복구 */
    void addPoint(Long memberNo, int usedPoint);

    /* 포인트 회수 */
    void usePoint(Long memberNo, int earnedPoint);
}
