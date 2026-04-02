package hotel_kiosk.service.admin;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.MemberDTO;
import hotel_kiosk.dto.customer.ReservationDTO;
import hotel_kiosk.mapper.admin.ReservationReadMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Log4j2
@Service
@RequiredArgsConstructor
public class ReservationReadServiceImpl implements ReservationReadService {
    private final ReservationReadMapper reservationReadMapper;
    private final ModelMapper modelMapper;

    @Override
    public List<ReservationDTO> read() {
        List<Reservations> reservationsList = reservationReadMapper.findAllReservation();
        List<ReservationDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationDTO.class));
        }
        return dtoList;
    }

    @Override
    public List<ReservationDTO> readByCheckIn(String checkIn) {
        List<Reservations> reservationsList = reservationReadMapper.findReservationByCheckin(checkIn);
        List<ReservationDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationDTO.class));
        }
        return dtoList;
    }

    @Override
    public List<ReservationDTO> readByStatus(String status) {
        List<Reservations> reservationsList = reservationReadMapper.findReservationByStatus(status);
        List<ReservationDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationDTO.class));
        }
        return dtoList;
    }

    @Override
    public ReservationDTO readByNum(int reservationId) {
        Reservations reservations = reservationReadMapper.findReservationByNum(reservationId);
        ReservationDTO reservationDTO = modelMapper.map(reservations, ReservationDTO.class);
        return reservationDTO;
    }

    @Override
    public List<ReservationDTO> readALLByNum(int reservationId) {
        List<Reservations> reservationsList = reservationReadMapper.findAllReservationByNum(reservationId);
        List<ReservationDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationDTO.class));
        }
        return dtoList;
    }

    @Override
    public ReservationDTO readByName(String name) {
        Reservations reservations = reservationReadMapper.findReservationByName(name);
        ReservationDTO reservationDTO = modelMapper.map(reservations, ReservationDTO.class);
        return reservationDTO;
    }

    @Override
    public List<ReservationDTO> readAllByName(String name) {
        List<Reservations> reservationsList = reservationReadMapper.findAllReservationByName(name);
        List<ReservationDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationDTO.class));
        }
        return dtoList;
    }

    @Override
    public void modify(ReservationDTO reservationDTO) {
        log.info(reservationDTO);

        Reservations reservations = modelMapper.map(reservationDTO, Reservations.class);
        log.info(reservations);
        reservationReadMapper.updateReservation(reservations);
    }

    @Override
    public void modifyStatus(int id, String status) {
        reservationReadMapper.updateReservationStatus(id, status);
    }

    @Override
    public List<Integer> getAllRoomNumbers() {
        return reservationReadMapper.findAllRoomNos();
    }
}
