namespace InventoryPro.Application.DTOs.Dashboard;

public class RecentStockTransactionDto
{
    public int Id { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string TransactionType { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public int PreviousStock { get; set; }
    public int NewStock { get; set; }
    public DateTime CreatedAt { get; set; }
}