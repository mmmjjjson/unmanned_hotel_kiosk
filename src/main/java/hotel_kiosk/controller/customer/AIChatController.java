package hotel_kiosk.controller.customer;

import hotel_kiosk.service.customer.ai.AiService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Log4j2
@Controller
@RequiredArgsConstructor
@RequestMapping("/JHotel/ai_chat")
public class AIChatController {
    private final AiService aiService;

    @GetMapping("")
    public String aiChat(HttpSession session, Model model) {
        String question = (String) session.getAttribute("finalQuestion");
        model.addAttribute("question", question);

        return "customer/ai_service/ai_chat";
    }

    @PostMapping("")
    @ResponseBody
    public Map<String, Object> ask(@RequestParam String question) {

        String answer = aiService.chatWithCompression(
                question,
                0.0,
                "",
                "kiosk-user" // conversationId
        );

        List<String> suggestions = aiService.suggest(question);

        return Map.of(
                "answer", answer,
                "suggestions", suggestions
        );
    }
}
