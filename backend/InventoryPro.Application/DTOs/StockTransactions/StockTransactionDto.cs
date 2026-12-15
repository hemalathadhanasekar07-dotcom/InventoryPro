namespace InventoryPro.Application.DTOs.StockTransactions;

public class StockTransactionDto
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public string ProductName { get; set; } = string.Empty;

    public string TransactionType { get; set; } = string.Empty;

    public int Quantity { get; set; }

    public int PreviousStock { get; set; }

    public int NewStock { get; set; }

    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; }
}