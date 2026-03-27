package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.admin.Auth;
import hotel_kiosk.domain.admin.RoomMaster;
import hotel_kiosk.domain.admin.Stocks;
import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.domain.customer.Reservations;
import org.apache.ibatis.annotations.Mapper;

import java.util.Date;
import java.util.List;

@Mapper
public interface AdminMapper {
    String getTime();
    /* 관리자 인증 */
    // 123
    Auth findByAdminId(String adminId);

    /* 고객 목록 */
    List<Members> findAllCustomer();

    /* 고객 조회 */
    List<Members> findCustomerByName(String name);      // 고객명
    List<Members> findCustomerByPhone(String phone);    // 연락처
    List<Members> findCustomerByNumber(Long id);        // 예약번호

    /* 객실 등록 */
    void insertRoomMaster(RoomMaster roomMaster);
    void insertRoomStatus(RoomMaster roomMaster);

    /* 객실 목록 */
    List<RoomMaster> findAllRoom();

    /* 객실 조회 */
    List<RoomMaster> findRoomByName(String name);   // 이름
    List<RoomMaster> findRoomByType(String Type);   // 객실 종류

    /* 객실 갱신 */
    void updateRoomMaster(RoomMaster roomMaster);
    void updateRoomStatus(RoomMaster roomMaster);

    /* 객실 삭제 */
    void deleteRoomMaster(int roomNum);
    void deleteRoomStatus(int roomNum);

    /* 재고 등록 */
    void insertStock(Stocks stocks);

    /* 재고 목록 */
    List<Stocks> findAllStock();

    /* 재고 경보 조회 */
    List<Stocks> findStockByWarning();

    /* 재고 수량 수정 */
    void updateStockUp(int stockId);    // 재고 충당
    void updateStockDown(int StockId);  // 재고 소비
    void updateStockStatus();           // 상태

    /* 재고 삭제 */
    void deleteStock(int stockId);

    /* 예약 목록 */
    List<Reservations> findAllReservation();

    /* 예약 조회 */
    List<Reservations> findReservationByCheckin(String checkIn);    // 체크인 날짜
    List<Reservations> findReservationByStatus(String status);     // 상태
    List<Reservations> findReservationByNum(int reservationId);        // 예약번호
    List<Reservations> findReservationByName(String name);       // 고객명

    /* 예약 수정 */
    void updateReservation(Reservations reservations);

    /* 현재 객실 수 */
    int countRoom();

    /* 현재 입실 수 */
    int countCheckin();

    /* 오늘 체크인 수 */
    int countCheckInToday();

    /* 재고 경고 수 */
    int countStockWarning();
}