package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.customer.MemberDTO;
import hotel_kiosk.dto.customer.ReservationDTO;
import hotel_kiosk.service.admin.ReservationReadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindException;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@Controller
@RequestMapping("/admin")
@Log4j2
@RequiredArgsConstructor
public class ReservationController {
    private final ReservationReadService reservationReadService;

    @GetMapping("/reservation")
    public String reservation(Model model) {
        log.info("reservation...");
        List<ReservationDTO> reservationDTOList = reservationReadService.read();
        log.info(reservationDTOList);
        model.addAttribute("reservations", reservationDTOList);
        return "admin/operation/reservation/reservation";
    }

    @GetMapping("/reservation/{reservationId}")
    @ResponseBody
    public ReservationDTO readOne(@PathVariable(required = false) Integer reservationId) {
        log.info("readOne...");
        return reservationReadService.readByNum(reservationId);
    }

    @GetMapping("/reservation/search")
    @ResponseBody
    public ResponseEntity<List<ReservationDTO>> searchCustomer(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String status) {

        log.info("검색 keyword: " + keyword);
        log.info("검색 date: " + date);
        log.info("검색 status: " + status);

        List<ReservationDTO> result = reservationReadService.read();

        if (keyword != null && !keyword.isBlank()) {
            List<ReservationDTO> byName = reservationReadService.readAllByName(keyword);
            if (byName != null && !byName.isEmpty()) {
                result = result.stream()
                        .filter(byName::contains)
                        .toList();
            }
        }

        // 3. 예약번호 검색 (숫자일 때)
        if (keyword != null && !keyword.isBlank()) {
            try {
                int id = Integer.parseInt(keyword);
                List<ReservationDTO> byId = reservationReadService.readALLByNum(id);
                if(byId != null & !Objects.requireNonNull(byId).isEmpty()) {
                    result = result.stream()
                            .filter(byId::contains)
                            .toList();
                }
            } catch (NumberFormatException ignored) {}
        }

        // 4. 날짜 검색
        if (date != null && !date.isBlank()) {
            List<ReservationDTO> byDate = reservationReadService.readByCheckIn(date);

            result = result.stream()
                    .filter(byDate::contains)
                    .toList();
        }

        // 5. 상태 검색
        if (status != null && !status.isBlank()) {
            List<ReservationDTO> byStatus = reservationReadService.readByStatus(status);

            result = result.stream()
                    .filter(byStatus::contains)
                    .toList();
        }

        log.info(ResponseEntity.ok(result));

        return ResponseEntity.ok(result.stream()
                .distinct()
                .toList());
    }

    @PutMapping(value = "/reservation/{reservationId}/status")
    @ResponseBody
    public Map<Integer, String> modifyStatus(@PathVariable Integer reservationId,
                                             @RequestBody Map<String, String> map) throws BindException {
        log.info("Put Status....");
        log.info(reservationId);;
        String status = map.get("status");
        log.info(status);

        reservationReadService.modifyStatus(reservationId, status);

        return Map.of(reservationId, status);
    }

    @PutMapping(value = "/reservation/{reservationId}")
    @ResponseBody
    public ReservationDTO modify(@PathVariable Integer reservationId,
                                 @RequestBody ReservationDTO reservationDTO) {
        log.info("Put modify....");
        log.info(reservationId);
        log.info(reservationDTO);

        reservationDTO.setReservationId(reservationId);

        reservationReadService.modify(reservationDTO);

        return reservationDTO;
    }

    @GetMapping("/reservation/rooms")
    @ResponseBody
    public List<Integer> getRooms() {
        return reservationReadService.getAllRoomNumbers();
    }

    @GetMapping("/reservation/list")
    @ResponseBody
    public List<ReservationDTO> getReservationList() {
        return reservationReadService.read();
    }
}
