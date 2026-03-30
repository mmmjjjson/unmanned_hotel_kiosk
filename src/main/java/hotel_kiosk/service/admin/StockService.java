package hotel_kiosk.service.admin;

import hotel_kiosk.dto.admin.StocksDTO;

import java.util.List;

public interface StockService {
    void add(StocksDTO stocksDTO);

    List<StocksDTO> read();

    List<StocksDTO> readByWaring();

    void stockUp(int stockId);
    void stockDown(int stockId);
    void modifyAllStock();

    void remove(int stockId);

}
