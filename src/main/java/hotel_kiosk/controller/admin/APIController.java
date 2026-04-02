//package hotel_kiosk.controller.admin;
//
//import hotel_kiosk.dto.admin.AdminDTO;
//import hotel_kiosk.dto.admin.PricingPolicyDTO;
//import hotel_kiosk.service.admin.AdminService;
//import hotel_kiosk.service.admin.PolicyService;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.log4j.Log4j2;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.core.Authentication;
//import org.springframework.stereotype.Controller;
//import org.springframework.ui.Model;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//
//@Controller
//@Log4j2
//@RequiredArgsConstructor
//public class APIController {
//
//    private final PolicyService policyService;
//    private final AdminService adminService;
//
//    /* ══════════════════════════════════════════════════
//       페이지 렌더링 (GET /admin/**)
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/admin/dashboard")
//    public String dashboard(Model model, Authentication authentication) {
//        model.addAttribute("adminId", authentication.getName());
//        model.addAttribute("currentMenu", "dashboard");
//        return "admin/main/dashboard";
//    }
//
//    @GetMapping("/admin/room")
//    public String room(Model model) {
//        model.addAttribute("currentMenu", "room");
//        return "admin/operation/room/room";
//    }
//
//    @GetMapping("/admin/customer")
//    public String customer(Model model) {
//        model.addAttribute("currentMenu", "customer");
//        return "admin/operation/customer/customer";
//    }
//
//    @GetMapping("/admin/reservation")
//    public String reservation(Model model) {
//        model.addAttribute("currentMenu", "reservation");
//        return "admin/operation/reservation/reservation";
//    }
//
//    @GetMapping("/admin/account")
//    public String account(Model model) {
//        model.addAttribute("currentMenu", "account");
//        model.addAttribute("adminList", adminService.getAll());
//        return "admin/management/user/account";
//    }
//
//    @GetMapping("/admin/mypage")
//    public String mypage(Model model, Authentication authentication) {
//        model.addAttribute("currentMenu", "mypage");
//        model.addAttribute("auth", adminService.getOne(authentication.getName()));
//        return "admin/management/user/mypage";
//    }
//
//    @GetMapping("/admin/policy")
//    public String policy(Model model) {
//        model.addAttribute("currentMenu", "policy");
//        List<PricingPolicyDTO> seasons = policyService.getAll();
//        model.addAttribute("seasons", seasons);
//        List<PricingPolicyDTO> weekly = policyService.getWeeklyPolicies();
//        Map<Integer, Double> weekdayMap = new HashMap<>();
//        for (int i = 1; i <= 7; i++) weekdayMap.put(i, 0.0);
//        for (PricingPolicyDTO p : weekly) {
//            if (p.getRepeatValue() == null) continue;
//            for (String d : p.getRepeatValue().split(",")) {
//                int day = Integer.parseInt(d);
//                if (weekdayMap.get(day) != 0.0) continue;
//                weekdayMap.put(day, p.getDiscountRate());
//            }
//        }
//        model.addAttribute("weekdayMap", weekdayMap);
//        return "admin/operation/policy/policy";
//    }
//
//    @GetMapping("/admin/refund")
//    public String refund(Model model) {
//        model.addAttribute("currentMenu", "refund");
//        return "admin/operation/reservation/refund";
//    }
//
//    @GetMapping("/admin/stock")
//    public String stock(Model model) {
//        model.addAttribute("currentMenu", "stock");
//        return "admin/operation/room/stock";
//    }
//
//    @GetMapping("/admin/statistic")
//    public String statistic(Model model) {
//        model.addAttribute("currentMenu", "statistic");
//        return "admin/management/report/statistic";
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 대시보드
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/api/admin/dashboard/kpi")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getDashboardKpi() {
//        log.info("대시보드 KPI 조회");
//        // TODO: DashboardService 구현 후 연동
//        return ResponseEntity.ok(Map.of("totalRooms", 0, "currentGuests", 0, "todayCheckIn", 0, "stockAlert", 0));
//    }
//
//    @GetMapping("/api/admin/dashboard/stock/alerts")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getDashboardStockAlerts() {
//        log.info("재고 경고 목록 조회");
//        return ResponseEntity.ok(Map.of("list", List.of()));
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 예약
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/api/admin/reservations")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getReservations(
//            @RequestParam(required = false) String keyword,
//            @RequestParam(required = false) String date,
//            @RequestParam(required = false) String status) {
//        log.info("예약 목록 조회 - keyword={}, date={}, status={}", keyword, date, status);
//        // TODO: ReservationService 구현 후 연동
//        return ResponseEntity.ok(Map.of("list", List.of()));
//    }
//
//    @GetMapping("/api/admin/reservations/{id}")
//    @ResponseBody
//    public ResponseEntity<Object> getReservation(@PathVariable Long id) {
//        log.info("예약 상세 조회 - id={}", id);
//        return ResponseEntity.ok(Map.of());
//    }
//
//    @PutMapping("/api/admin/reservations/{id}")
//    @ResponseBody
//    public ResponseEntity<Void> updateReservation(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
//        log.info("예약 수정 - id={}", id);
//        return ResponseEntity.ok().build();
//    }
//
//    @PatchMapping("/api/admin/reservations/{id}/status")
//    @ResponseBody
//    public ResponseEntity<Void> changeReservationStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
//        log.info("예약 상태 변경 - id={}, status={}", id, body.get("status"));
//        return ResponseEntity.ok().build();
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 객실
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/api/admin/rooms")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getRooms(@RequestParam(required = false) String floor) {
//        log.info("객실 목록 조회 - floor={}", floor);
//        return ResponseEntity.ok(Map.of("rooms", List.of()));
//    }
//
//    @GetMapping("/api/admin/rooms/{id}")
//    @ResponseBody
//    public ResponseEntity<Object> getRoom(@PathVariable Long id) {
//        log.info("객실 상세 조회 - id={}", id);
//        return ResponseEntity.ok(Map.of());
//    }
//
//    @PostMapping("/api/admin/rooms")
//    @ResponseBody
//    public ResponseEntity<Void> registerRoom(@RequestBody Map<String, Object> payload) {
//        log.info("객실 등록 - payload={}", payload);
//        return ResponseEntity.ok().build();
//    }
//
//    @DeleteMapping("/api/admin/rooms/{id}")
//    @ResponseBody
//    public ResponseEntity<Void> deleteRoom(@PathVariable Long id) {
//        log.info("객실 삭제 - id={}", id);
//        return ResponseEntity.ok().build();
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 고객
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/api/admin/customers")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getCustomers(@RequestParam(required = false) String keyword) {
//        log.info("고객 목록 조회 - keyword={}", keyword);
//        return ResponseEntity.ok(Map.of("list", List.of()));
//    }
//
//    @GetMapping("/api/admin/customers/{id}")
//    @ResponseBody
//    public ResponseEntity<Object> getCustomer(@PathVariable Long id) {
//        log.info("고객 상세 조회 - id={}", id);
//        return ResponseEntity.ok(Map.of("name","","phone","","birthdate","","reservationCount",0,"totalPayment",0,"point",0,"lastVisit",""));
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 환불
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/api/admin/refunds")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getRefunds(@RequestParam(required = false) String status) {
//        log.info("환불 목록 조회 - status={}", status);
//        return ResponseEntity.ok(Map.of("list", List.of()));
//    }
//
//    @GetMapping("/api/admin/refunds/{id}")
//    @ResponseBody
//    public ResponseEntity<Object> getRefund(@PathVariable Long id) {
//        log.info("환불 상세 조회 - id={}", id);
//        return ResponseEntity.ok(Map.of());
//    }
//
//    @PostMapping("/api/admin/refunds/{id}/approve")
//    @ResponseBody
//    public ResponseEntity<Void> approveRefund(@PathVariable Long id, @RequestBody Map<String, String> body) {
//        log.info("환불 승인 - id={}, reason={}", id, body.get("reason"));
//        return ResponseEntity.ok().build();
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 재고
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/api/admin/stock")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getStocks(@RequestParam(required = false) String filter) {
//        log.info("재고 목록 조회 - filter={}", filter);
//        return ResponseEntity.ok(Map.of("list", List.of()));
//    }
//
//    @PostMapping("/api/admin/stock")
//    @ResponseBody
//    public ResponseEntity<Void> registerStock(@RequestBody Map<String, Object> payload) {
//        log.info("재고 등록(admin) - payload={}", payload);
//        return ResponseEntity.ok().build();
//    }
//
//    @PutMapping("/api/admin/stock/{id}")
//    @ResponseBody
//    public ResponseEntity<Void> updateStock(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
//        log.info("재고 수정(admin) - id={}", id);
//        return ResponseEntity.ok().build();
//    }
//
//    /** stock.html 인라인 스크립트에서 호출하는 경로 */
//    @PostMapping("/api/stock")
//    @ResponseBody
//    public ResponseEntity<Void> registerStockInline(@RequestBody Map<String, Object> payload) {
//        log.info("재고 등록(inline) - payload={}", payload);
//        return ResponseEntity.ok().build();
//    }
//
//    @PutMapping("/api/stock")
//    @ResponseBody
//    public ResponseEntity<Void> updateStockInline(@RequestBody Map<String, Object> payload) {
//        log.info("재고 수정(inline) - payload={}", payload);
//        return ResponseEntity.ok().build();
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 통계
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/api/admin/statistic")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getStatistic(
//            @RequestParam(required = false) String startDate,
//            @RequestParam(required = false) String endDate,
//            @RequestParam(required = false) String unit) {
//        log.info("통계 조회 - startDate={}, endDate={}, unit={}", startDate, endDate, unit);
//        return ResponseEntity.ok(Map.of("totalRevenue", 0, "occupancyRate", 0.0, "revenueChart", List.of(), "occupancyChart", List.of()));
//    }
//
//    @GetMapping("/api/admin/statistic/excel")
//    @ResponseBody
//    public ResponseEntity<byte[]> downloadStatisticExcel(
//            @RequestParam(required = false) String startDate,
//            @RequestParam(required = false) String endDate) {
//        log.info("통계 엑셀 다운로드 - startDate={}, endDate={}", startDate, endDate);
//        // TODO: StatisticService 구현 후 연동
//        return ResponseEntity.ok().build();
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 계정 관리
//    ══════════════════════════════════════════════════ */
//
//    @GetMapping("/api/admin/accounts")
//    @ResponseBody
//    public ResponseEntity<Map<String, Object>> getAccounts(@RequestParam(required = false) String type) {
//        log.info("계정 목록 조회 - type={}", type);
//        return ResponseEntity.ok(Map.of("list", adminService.getAll()));
//    }
//
//    @PostMapping("/api/admin/accounts")
//    @ResponseBody
//    public ResponseEntity<Void> registerAccount(@RequestBody AdminDTO adminDTO) {
//        log.info("계정 등록 - adminId={}", adminDTO.getAdminId());
//        adminService.add(adminDTO);
//        return ResponseEntity.ok().build();
//    }
//
//    @PutMapping("/api/admin/accounts/{id}")
//    @ResponseBody
//    public ResponseEntity<Void> updateAccount(@PathVariable String id, @RequestBody AdminDTO adminDTO) {
//        log.info("계정 수정 - id={}", id);
//        adminDTO.setAdminId(id);
//        adminService.modify(adminDTO);
//        return ResponseEntity.ok().build();
//    }
//
//    @PatchMapping("/api/admin/accounts/{id}/permission")
//    @ResponseBody
//    public ResponseEntity<Void> updatePermission(@PathVariable String id, @RequestBody Map<String, String> body) {
//        log.info("권한 변경 - id={}, permType={}", id, body.get("permType"));
//        // TODO: AdminAccountService.updateRole 연동
//        return ResponseEntity.ok().build();
//    }
//
//    /* ══════════════════════════════════════════════════
//       REST API — 마이페이지
//    ══════════════════════════════════════════════════ */
//
//    @PutMapping("/api/admin/mypage")
//    @ResponseBody
//    public ResponseEntity<Void> updateMypage(@RequestBody Map<String, String> payload, Authentication authentication) {
//        String adminId = authentication.getName();
//        log.info("내 정보 수정 - adminId={}", adminId);
//        AdminDTO adminDTO = AdminDTO.builder()
//                .adminId(adminId)
//                .adminEmail(payload.get("email"))
//                .adminPhone(payload.get("phone"))
//                .password(payload.get("password"))
//                .build();
//        adminService.modify(adminDTO);
//        return ResponseEntity.ok().build();
//    }
//}
