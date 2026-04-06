package hotel_kiosk.mapper.customer;

import hotel_kiosk.domain.customer.Members;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;

@Mapper
public interface PayMapper {
    /* 회원 조회 (사용 가능 포인트 조회) */
    Members selectMemberByPhoneAndBirth(@Param("memberPhone") String memberPhone,
                         @Param("memberBirth") LocalDate memberBirth);
}
