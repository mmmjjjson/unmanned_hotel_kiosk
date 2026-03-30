package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.customer.Members;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface MemberReadMapper {
    /* 고객 목록 */
    List<Members> findAllCustomer();

    /* 고객 조회 */
    Members findCustomerByName(String name);      // 고객명
    List<Members> findCustomerByPhone(String phone);    // 연락처
    List<Members> findCustomerByNumber(Long id);        // 예약번호
}
