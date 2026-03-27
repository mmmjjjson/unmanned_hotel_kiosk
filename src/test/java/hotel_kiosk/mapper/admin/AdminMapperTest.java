package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.admin.RoomMaster;
import hotel_kiosk.domain.admin.Stocks;
import hotel_kiosk.domain.customer.Members;
import lombok.extern.log4j.Log4j2;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

@Log4j2
@SpringBootTest
class AdminMapperTest {
    @Autowired
    private AdminMapper adminMapper;

    @Test
    void getTime() {
        log.info(adminMapper.getTime());
    }

    @Test
    void selectAllTest() {
        List<Members> membersList = adminMapper.findAllCustomer();
        for (Members members : membersList) {
            log.info(members);
        }
    }

    @Test
    void selectByName() {
        String name = "";
        List<Members> membersList = adminMapper.findCustomerByName(name);
        for (Members members : membersList) {
            log.info(members);
        }
    }

    @Test
    void selectByPhone() {
        String phone = "";
        List<Members> membersList = adminMapper.findCustomerByPhone(phone);
        for (Members members : membersList) {
            log.info(members);
        }
    }

    @Test
    void selectByNumber() {
        Long number = 0L;
        List<Members> membersList = adminMapper.findCustomerByNumber(number);
        for (Members members : membersList) {
            log.info(members);
        }
    }

    @Test
    void insertRoom() {
        RoomMaster roomMaster = RoomMaster.builder()
                .roomNo(1000)
                .roomName("테스트")
                .roomType("테스트타입")
                .roomView("테스트뷰")
                .roomFloor(10)
                .basePrice(1000)
                .maxPeople(2)
                .bedType("테스트")
                .area(10.0)
                .rating(5.0)
                .imageUrl("test")
                .build();
        log.info(roomMaster);
        adminMapper.insertRoomMaster(roomMaster);
        adminMapper.insertRoomStatus(roomMaster);
    }

    @Test
    void selectAllRoom() {
        List<RoomMaster> roomMasters = adminMapper.findAllRoom();
        for (RoomMaster roomMaster : roomMasters) {
            log.info(roomMaster);
        }
    }

    @Test
    void selectRoomByName() {
        String name = "테스트";
        List<RoomMaster> roomMasters = adminMapper.findRoomByName(name);
        for (RoomMaster roomMaster : roomMasters) {
            log.info(roomMaster);
        }
    }

    @Test
    void selectRoomByType() {
        String type = "테스트타입";
        List<RoomMaster> roomMasters = adminMapper.findRoomByType(type);
        for (RoomMaster roomMaster : roomMasters) {
            log.info(roomMaster);
        }
    }

    @Test
    void updateRoom() {
        RoomMaster roomMaster = RoomMaster.builder()
                .roomNo(1000)
                .roomName("수정 테스트")
                .roomType("수정 테스트타입")
                .roomView("수정 테스트뷰")
                .roomFloor(10)
                .basePrice(1300)
                .maxPeople(3)
                .bedType("수정 테스트")
                .area(10.0)
                .rating(4.5)
                .imageUrl("수정 test")
                .build();
        adminMapper.updateRoomMaster(roomMaster);
        adminMapper.updateRoomStatus(roomMaster);
    }

    @Test
    void deleteRoom() {
        int roomNo = 1000;
        adminMapper.deleteRoomStatus(roomNo);
        adminMapper.deleteRoomMaster(roomNo);
    }

    @Test
    void insertStock() {
        Stocks stocks = Stocks.builder()
                .stockName("테스트")
                .stockCount(5)
                .minStock(4)
                .build();
        adminMapper.insertStock(stocks);
        adminMapper.updateStockStatus();
    }

    @Test
    void findAllStock() {
        List<Stocks> stocksList = adminMapper.findAllStock();
        for (Stocks stocks : stocksList) {
            log.info(stocks);
        }
    }

    @Test
    void updateStockUp() {
        adminMapper.updateStockUp(1);
        adminMapper.updateStockStatus();
    }

    @Test
    void updateStockDown() {
        adminMapper.updateStockDown(1);
        adminMapper.updateStockStatus();
    }

    @Test
    void findStockByWarning() {
        List<Stocks> stocksList = adminMapper.findStockByWarning();
        for (Stocks stocks : stocksList) {
            log.info(stocks);
        }
    }
}