package hotel_kiosk.controller.admin;

import hotel_kiosk.domain.admin.RoomOptionsSummary;
import hotel_kiosk.dto.admin.PricePreviewDTO;
import hotel_kiosk.dto.customer.ReservationsDTO;
import hotel_kiosk.mapper.admin.ReservationReadMapper;
import hotel_kiosk.service.admin.MemberReadService;
import hotel_kiosk.service.admin.MembersPointService;
import hotel_kiosk.service.admin.ReservationReadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindException;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@Controller
@RequestMapping("/admin/reservation")
@Log4j2
@RequiredArgsConstructor
public class ReservationController {
    private final ReservationReadService reservationReadService;
    private final ReservationReadMapper reservationReadMapper;

    @GetMapping
    public String reservation(Model model) {
        log.info("reservation...");
        List<ReservationsDTO> reservationDTOList = reservationReadService.read();
        log.info(reservationDTOList);
        model.addAttribute("reservations", reservationDTOList);
        return "admin/operation/reservation/reservation";
    }

    @GetMapping("/{reservationId}")
    @ResponseBody
    public ReservationsDTO readOne(@PathVariable(required = false) String reservationId) {
        log.info("readOne...");

        ReservationsDTO reservationsDTO = reservationReadService.readByNum(reservationId);
        RoomOptionsSummary roomOptionsSummary = reservationReadMapper.findRoomOptions(reservationId);
        log.info(roomOptionsSummary);
        reservationsDTO.setOptions(roomOptionsSummary);
        log.info(reservationsDTO);
        return reservationsDTO;
    }

    @GetMapping("/search")
    @ResponseBody
    public ResponseEntity<List<ReservationsDTO>> searchCustomer(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String payStatus) {

        log.info("검색 keyword: " + keyword);
        log.info("검색 date: " + date);
        log.info("검색 status: " + payStatus);

        List<ReservationsDTO> result = reservationReadService.read();

        if (keyword != null && !keyword.isBlank()) {
            List<ReservationsDTO> byName = reservationReadService.readAllByName(keyword);
            if (byName != null && !byName.isEmpty()) {
                result = result.stream()
                        .filter(byName::contains)
                        .toList();
            }
        }

        // 3. 예약번호 검색 (숫자일 때)
        if (keyword != null && !keyword.isBlank()) {
            try {
                List<ReservationsDTO> byId = reservationReadService.readALLByNum(keyword);
                if(byId != null & !Objects.requireNonNull(byId).isEmpty()) {
                    result = result.stream()
                            .filter(byId::contains)
                            .toList();
                }
            } catch (NumberFormatException ignored) {}
        }

        // 4. 날짜 검색
        if (date != null && !date.isBlank()) {
            List<ReservationsDTO> byDate = reservationReadService.readByCheckIn(date);

            result = result.stream()
                    .filter(byDate::contains)
                    .toList();
        }

        // 5. 상태 검색
        if (payStatus != null && !payStatus.isBlank()) {
            List<ReservationsDTO> byPayStatus = reservationReadService.readByStatus(payStatus);

            result = result.stream()
                    .filter(byPayStatus::contains)
                    .toList();
        }

        log.info(ResponseEntity.ok(result));

        return ResponseEntity.ok(result.stream()
                .distinct()
                .toList());
    }

    @PutMapping(value = "/{reservationId}/status")
    @ResponseBody
    public Map<String, String> modifyStatus(@PathVariable String reservationId,
                                             @RequestBody ReservationsDTO dto) throws BindException {
        log.info("Put Status....");
        log.info(reservationId);;
        log.info(dto.getStatus());

        reservationReadService.modifyStatus(reservationId, dto.getStatus());

        return Map.of(reservationId, dto.getStatus());
    }

    @PutMapping(value = "/{reservationId}")
    @ResponseBody
    public ReservationsDTO modify(@PathVariable String reservationId,
                                 @RequestBody ReservationsDTO reservationDTO) {
        log.info("Put modify....");
        log.info(reservationId);
        log.info(reservationDTO);
        log.info(reservationDTO.getPayStatus());

        reservationDTO.setReservationId(reservationId);

        reservationReadService.modify(reservationDTO);
        reservationReadService.modifyStatus(reservationId, reservationDTO.getPayStatus());

        return reservationDTO;
    }

    @GetMapping("/rooms")
    @ResponseBody
    public List<Integer> getRooms() {
        return reservationReadService.getAllRoomNumbers();
    }

    @GetMapping("/list")
    @ResponseBody
    public List<ReservationsDTO> getReservationList() {
        return reservationReadService.read();
    }



    /* 결제 취소 및 환불 승인 */
    @PutMapping("/{reservationId}/cancel")
    @ResponseBody
    public ResponseEntity<Void> cancel(@PathVariable String reservationId) {

        log.info("환불 처리 요청 - reservationId={}", reservationId);

        try {
            reservationReadService.processRefund(reservationId);
            log.info("환불 처리 완료 - reservationId={}", reservationId);
            return ResponseEntity.ok().build();
        } catch (IllegalStateException e) {
            if ("ALREADY_CANCELED".equals(e.getMessage())) {
                log.warn("이미 취소된 예약 환불 요청 - reservationId={}", reservationId);
                return ResponseEntity.status(400).build();
            }

            if ("INVALID_STATUS".equals(e.getMessage())) {
                log.warn("환불 불가 상태 - {}", reservationId);
                return ResponseEntity.status(400).build();
            }

            log.error("환불 처리 중 비즈니스 오류 발생 - reservationId={}", reservationId, e);
            return ResponseEntity.status(500).build();
        }
    }

    @PostMapping("/preview-price")
    @ResponseBody
    public int previewPrice(@RequestBody PricePreviewDTO dto) {

        int total = reservationReadService.calculatePreviewPrice(
                dto.getReservationId(),
                dto.getRoomNo(),
                dto.getCheckinDate(),
                dto.getCheckoutDate()
        );

        log.info(total);

        return total;
    }
}
