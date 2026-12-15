using InventoryPro.Core.Entities;

namespace InventoryPro.Application.Interfaces.Repositories;

public interface IStockTransactionRepository
{
    Task<IEnumerable<StockTransaction>> GetAllAsync();

    Task<StockTransaction?> GetByIdAsync(int id);

    Task<StockTransaction> AddAsync(StockTransaction transaction);
}