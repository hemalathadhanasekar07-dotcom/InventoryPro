using System.ComponentModel.DataAnnotations;

namespace InventoryPro.Application.DTOs.StockTransactions;

public class CreateStockTransactionDto
{
    [Range(1, int.MaxValue)]
    public int ProductId { get; set; }

    public string TransactionType { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }

    [StringLength(500)]
    public string? Notes { get; set; }
}