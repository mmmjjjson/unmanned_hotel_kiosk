package hotel_kiosk.mapper.customer;

import hotel_kiosk.domain.admin.InformBoard;
import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.domain.customer.Reservations;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface CustomerMapper {
    List<InformBoard> selectAllInformBoard();
    Reservations selectOneReservation(String reservationId);
    Members selectOneMember(Long memberNo);
}