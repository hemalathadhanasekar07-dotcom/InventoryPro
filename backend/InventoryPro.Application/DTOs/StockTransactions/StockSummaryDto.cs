namespace InventoryPro.Application.DTOs.StockTransactions;

public class StockSummaryDto
{
    public int TotalProducts { get; set; }

    public int TotalStockUnits { get; set; }

    public int LowStockProducts { get; set; }

    public int OutOfStockProducts { get; set; }
}