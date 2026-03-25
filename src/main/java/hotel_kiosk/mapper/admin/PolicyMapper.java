package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.admin.PricingPolicy;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PolicyMapper {
    void insert (PricingPolicy pricingPolicy);
}
