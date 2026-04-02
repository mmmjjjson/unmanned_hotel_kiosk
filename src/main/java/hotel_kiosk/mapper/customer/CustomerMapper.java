package hotel_kiosk.mapper.customer;

import hotel_kiosk.domain.admin.InformBoard;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface CustomerMapper {
    List<InformBoard> selectAllInformBoard();
}