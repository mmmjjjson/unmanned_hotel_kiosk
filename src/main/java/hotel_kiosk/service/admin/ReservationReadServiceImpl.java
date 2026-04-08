package hotel_kiosk.service.admin;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.MemberDTO;
import hotel_kiosk.dto.customer.ReservationsDTO;
import hotel_kiosk.mapper.admin.ReservationReadMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.data.repository.query.Param;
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
    public List<ReservationsDTO> read() {
        List<Reservations> reservationsList = reservationReadMapper.findAllReservation();
        List<ReservationsDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationsDTO.class));
        }
        return dtoList;
    }

    @Override
    public List<ReservationsDTO> readByCheckIn(String checkIn) {
        List<Reservations> reservationsList = reservationReadMapper.findReservationByCheckin(checkIn);
        List<ReservationsDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationsDTO.class));
        }
        return dtoList;
    }

    @Override
    public List<ReservationsDTO> readByStatus(String status) {
        List<Reservations> reservationsList = reservationReadMapper.findReservationByStatus(status);
        List<ReservationsDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationsDTO.class));
        }
        return dtoList;
    }

    @Override
    public ReservationsDTO readByNum(String reservationId) {
        Reservations reservations = reservationReadMapper.findReservationByNum(reservationId);
        ReservationsDTO reservationsDTO = modelMapper.map(reservations, ReservationsDTO.class);
        return reservationsDTO;
    }

    @Override
    public List<ReservationsDTO> readALLByNum(String reservationId) {
        List<Reservations> reservationsList = reservationReadMapper.findAllReservationByNum(reservationId);
        List<ReservationsDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationsDTO.class));
        }
        return dtoList;
    }

    @Override
    public ReservationsDTO readByName(String name) {
        Reservations reservations = reservationReadMapper.findReservationByName(name);
        ReservationsDTO reservationsDTO = modelMapper.map(reservations, ReservationsDTO.class);
        return reservationsDTO;
    }

    @Override
    public List<ReservationsDTO> readAllByName(String name) {
        List<Reservations> reservationsList = reservationReadMapper.findAllReservationByName(name);
        List<ReservationsDTO> dtoList = new ArrayList<>();
        for (Reservations reservations : reservationsList) {
            dtoList.add(modelMapper.map(reservations, ReservationsDTO.class));
        }
        return dtoList;
    }

    @Override
    public void modify(ReservationsDTO reservationsDTO) {
        log.info(reservationsDTO);

        Reservations reservations = modelMapper.map(reservationsDTO, Reservations.class);
        log.info(reservations);
        reservationReadMapper.updateReservation(reservations);
    }

    @Override
    public void modifyStatus(
            @Param("reservationId") String id,
            @Param("payStatus") String payStatus) {
        reservationReadMapper.updateReservationStatus(id, payStatus);
    }

    @Override
    public List<Integer> getAllRoomNumbers() {
        return reservationReadMapper.findAllRoomNos();
    }
}
