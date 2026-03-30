package hotel_kiosk.service.admin;

import hotel_kiosk.domain.admin.RoomMaster;
import hotel_kiosk.domain.admin.RoomStatus;
import hotel_kiosk.dto.admin.RoomMasterDTO;
import hotel_kiosk.dto.admin.RoomStatusDTO;
import hotel_kiosk.mapper.admin.RoomMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Log4j2
@Service
@RequiredArgsConstructor
public class RoomServiceImpl implements RoomService {
    private final RoomMapper roomMapper;
    private final ModelMapper modelMapper;

    @Override
    public void add(RoomMasterDTO roomMasterDTO) {
        log.info("roomMasterDTO: {}", roomMasterDTO);

        RoomMaster roomMaster = modelMapper.map(roomMasterDTO, RoomMaster.class);
        log.info(roomMaster);
        roomMapper.insertRoomMaster(roomMaster);
        roomMapper.insertRoomStatus(roomMaster);
    }

    @Override
    public List<RoomMasterDTO> read() {
        List<RoomMaster> roomMasterDTOS = roomMapper.findAllRoom();
        List<RoomMasterDTO> dtoList = new ArrayList<>();
        for (RoomMaster roomMaster : roomMasterDTOS) {
            dtoList.add(modelMapper.map(roomMaster, RoomMasterDTO.class));
        }
        return dtoList;
    }

    @Override
    public RoomMasterDTO readByName(String name) {
        RoomMaster roomMaster = roomMapper.findRoomByName(name);

        RoomMasterDTO roomMasterDTO = modelMapper.map(roomMaster, RoomMasterDTO.class);

        return roomMasterDTO;
    }

    @Override
    public List<RoomMasterDTO> readByType(String type) {
        List<RoomMaster> roomMasterDTOS = roomMapper.findRoomByType(type);
        List<RoomMasterDTO> dtoList = new ArrayList<>();
        for (RoomMaster roomMaster : roomMasterDTOS) {
            dtoList.add(modelMapper.map(roomMaster, RoomMasterDTO.class));
        }
        return dtoList;
    }

    @Override
    public void modify(RoomMasterDTO roomMasterDTO) {
        log.info(roomMasterDTO);

        RoomMaster roomMaster = modelMapper.map(roomMasterDTO, RoomMaster.class);
        log.info(roomMaster);
        roomMapper.updateRoomMaster(roomMaster);
    }

    @Override
    public void modifyByCurrentStatus(RoomStatusDTO roomStatusDTO) {
        log.info(roomStatusDTO);

        RoomStatus roomStatus = modelMapper.map(roomStatusDTO, RoomStatus.class);
        log.info(roomStatus);

        roomMapper.updateRoomCurrentStatus(roomStatus);
    }

    @Override
    public void remove(int roomNum) {
        roomMapper.deleteRoomStatus(roomNum);
        roomMapper.deleteRoomMaster(roomNum);
    }
}
