using InventoryPro.Application.Interfaces.Repositories;
using InventoryPro.Core.Entities;
using InventoryPro.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace InventoryPro.Infrastructure.Repositories;

public class StockTransactionRepository : IStockTransactionRepository
{
    private readonly ApplicationDbContext _context;

    public StockTransactionRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<StockTransaction>> GetAllAsync()
    {
        return await _context.StockTransactions
            .Include(st => st.Product)
            .AsNoTracking()
            .OrderByDescending(st => st.CreatedAt)
            .ToListAsync();
    }

    public async Task<StockTransaction?> GetByIdAsync(int id)
    {
        return await _context.StockTransactions
            .Include(st => st.Product)
            .FirstOrDefaultAsync(st => st.Id == id);
    }

    public async Task<StockTransaction> AddAsync(StockTransaction transaction)
    {
        _context.StockTransactions.Add(transaction);
        await _context.SaveChangesAsync();

        return transaction;
    }
}