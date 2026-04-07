package hotel_kiosk.mapper.customer;

import hotel_kiosk.domain.customer.TossLog;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TossLogMapper {

    // 결제 로그 저장
    void insert(TossLog tossLog);
}
