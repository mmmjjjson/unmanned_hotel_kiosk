package hotel_kiosk.service.admin;

import hotel_kiosk.domain.admin.RoomMaster;
import hotel_kiosk.dto.admin.RoomMasterDTO;
import hotel_kiosk.dto.admin.RoomStatusDTO;

import java.util.List;

public interface RoomService {
    void add(RoomMasterDTO roomMasterDTO);  // 객실 등록

    List<RoomMasterDTO> read(); // 객실 목록

    // 객실 조회
    RoomMasterDTO readByName(String name);          // 이름 기준
    List<RoomMasterDTO> readByType(String type);    // 타입 기준

    void modify(RoomMasterDTO roomMasterDTO);       // 객실 수정
    void modifyByCurrentStatus(RoomStatusDTO roomStatusDTO);    // 객실 상태 수정

    void remove(int roomNum);                       // 객실 삭제
}
