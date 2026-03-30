package hotel_kiosk.mapper.admin;

import hotel_kiosk.domain.admin.RoomMaster;
import hotel_kiosk.domain.admin.RoomStatus;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface RoomMapper {

    /* 객실 등록 */
    void insertRoomMaster(RoomMaster roomMaster);
    void insertRoomStatus(RoomMaster roomMaster);

    /* 객실 목록 */
    List<RoomMaster> findAllRoom();

    /* 객실 조회 */
    RoomMaster findRoomByName(String name);   // 이름
    List<RoomMaster> findRoomByType(String Type);   // 객실 종류

    /* 객실 갱신 */
    void updateRoomMaster(RoomMaster roomMaster);

    /* 객실 현재 상태 변경 */
    void updateRoomCurrentStatus(RoomStatus roomStatus);

    /* 객실 삭제 */
    void deleteRoomMaster(int roomNum);
    void deleteRoomStatus(int roomNum);
}
