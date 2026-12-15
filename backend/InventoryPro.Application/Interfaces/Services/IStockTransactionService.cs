using InventoryPro.Application.DTOs.StockTransactions;

namespace InventoryPro.Application.Interfaces.Services;

public interface IStockTransactionService
{
    Task<IEnumerable<StockTransactionDto>> GetAllAsync();

    Task<StockTransactionDto?> GetByIdAsync(int id);

    Task<StockTransactionDto> CreateAsync(CreateStockTransactionDto dto);

    Task<IEnumerable<StockTransactionDto>> GetByProductIdAsync(int productId);

    Task<StockSummaryDto> GetStockSummaryAsync();
}