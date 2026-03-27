//package hotel_kiosk.controller.admin;
//
//import lombok.extern.log4j.Log4j2;
//import org.springframework.stereotype.Controller;
//import org.springframework.ui.Model;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.RequestMapping;
//
//@Controller
//@RequestMapping("/admin")
//@Log4j2
//public class AdminController {
//    @GetMapping("/dashboard")
//    public String dashboard(Model model) {
//        return "admin/main/dashboard";
//    }
//
//    @GetMapping("/room")
//    public String room() {
//        return "admin/operation/room/room";
//    }
//
//    @GetMapping("/customer")
//    public String member() {
//        return "admin/operation/customer/customer";
//    }
//
//    @GetMapping("/reservation")
//    public String reservation() {
//        return "admin/operation/reservation/reservation";
//    }
//
//    @GetMapping("/account")
//    public String account() {
//        return "admin/management/user/account";
//    }
//
//    @GetMapping("/mypage")
//    public String mypage() {
//        return "admin/management/user/mypage";
//    }
//
//    @GetMapping("/policy")
//    public String policy() {
//        return "admin/operation/policy/policy";
//    }
//
//    @GetMapping("/refund")
//    public String refund() {
//        return "admin/operation/reservation/refund";
//    }
//
//    @GetMapping("/stock")
//    public String stock() {
//        return "admin/operation/room/stock";
//    }
//
//    @GetMapping("/statistic")
//    public String statistic() {
//        return "admin/management/report/statistic";
//    }
//}