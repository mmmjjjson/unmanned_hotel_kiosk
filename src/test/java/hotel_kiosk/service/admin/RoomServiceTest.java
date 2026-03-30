package hotel_kiosk.service.admin;

import hotel_kiosk.dto.admin.RoomMasterDTO;
import hotel_kiosk.dto.admin.RoomStatusDTO;
import hotel_kiosk.mapper.admin.AdminMapper;
import lombok.extern.log4j.Log4j2;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@Log4j2
@SpringBootTest
@ExtendWith(SpringExtension.class)
class RoomServiceTest {
    @Autowired(required = false)
    private RoomService roomService;

    @Test
    void add() {
        RoomMasterDTO roomMasterDTO = RoomMasterDTO.builder()
                .roomNo(200)
                .roomName("서비스 테스트")
                .roomType("서비스 테스트타입")
                .roomView("서비스 테스트뷰")
                .roomFloor(20)
                .basePrice(2000)
                .maxPeople(4)
                .bedType("서비스 테스트")
                .area(20.0)
                .rating(4.4)
                .imageUrl("service test")
                .build();
        log.info(roomMasterDTO);
        roomService.add(roomMasterDTO);
    }

    @Test
    void read() {
        List<RoomMasterDTO> roomMasterDTOS = roomService.read();
        for (RoomMasterDTO roomMasterDTO : roomMasterDTOS) {
            log.info(roomMasterDTO);
        }
    }

    @Test
    void readByName() {
        String name = "로얄 스위트 오션";
        RoomMasterDTO roomMasterDTO = roomService.readByName(name);
        log.info(roomMasterDTO);
    }

    @Test
    void readByType() {
        String type = "Suite";
        List<RoomMasterDTO> roomMasterDTOS = roomService.readByType(type);
        for (RoomMasterDTO roomMasterDTO : roomMasterDTOS) {
            log.info(roomMasterDTO);
        }
    }

    @Test
    void modify() {
        int roomNum = 200;
        RoomMasterDTO roomMasterDTO = RoomMasterDTO.builder()
                .roomNo(roomNum)
                .roomName("서비스 테스트 수정")
                .roomType("서비스 테스트타입 수정")
                .roomView("서비스 테스트뷰 수정")
                .roomFloor(20)
                .basePrice(2000)
                .maxPeople(4)
                .bedType("서비스 테스트 수정")
                .area(20.0)
                .rating(4.5)
                .imageUrl("service test modify")
                .build();
        roomService.modify(roomMasterDTO);
    }

    @Test
    void modifyByStatus() {
        RoomStatusDTO roomStatusDTO = RoomStatusDTO.builder()
                .roomNo(1000)
                .currentStatus("Cleaning")
                .build();
        roomService.modifyByCurrentStatus(roomStatusDTO);
    }

    @Test
    void remove() {
        int roomNum = 200;
        roomService.remove(roomNum);
    }
}