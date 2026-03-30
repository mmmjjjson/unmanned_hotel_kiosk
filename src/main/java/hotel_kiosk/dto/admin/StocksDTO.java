package hotel_kiosk.dto.admin;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Builder
@ToString
@AllArgsConstructor
@NoArgsConstructor
public class StocksDTO {
    private Long stockId; // '재고 ID'
    private String stockName; // '재고명'
    private Integer stockCount; // '재고 수량'
    private Integer minStock; // '재고 최소 보유 수량'
    private String stockStatus; // '재고 보유 상태'
}
