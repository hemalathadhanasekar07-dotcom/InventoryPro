using InventoryPro.Application.DTOs.Dashboard;
using InventoryPro.Application.Interfaces.Repositories;
using InventoryPro.Application.Interfaces.Services;

namespace InventoryPro.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IProductRepository _productRepository;
    private readonly ISupplierRepository _supplierRepository;
    private readonly IStockTransactionRepository _transactionRepository;

    public DashboardService(
        IProductRepository productRepository,
        ISupplierRepository supplierRepository,
        IStockTransactionRepository transactionRepository)
    {
        _productRepository = productRepository;
        _supplierRepository = supplierRepository;
        _transactionRepository = transactionRepository;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var products = (await _productRepository.GetAllAsync()).ToList();
        var suppliers = (await _supplierRepository.GetAllAsync()).ToList();

        return new DashboardSummaryDto
        {
            TotalProducts = products.Count,
            TotalSuppliers = suppliers.Count,
            TotalStockUnits = products.Sum(p => p.QuantityInStock),
            LowStockProducts = products.Count(p =>
                p.QuantityInStock > 0 &&
                p.QuantityInStock <= p.MinimumStockLevel),
            OutOfStockProducts = products.Count(p =>
                p.QuantityInStock == 0)
        };
    }

    public async Task<IEnumerable<RecentStockTransactionDto>>
        GetRecentTransactionsAsync()
    {
        var transactions = await _transactionRepository.GetAllAsync();

        return transactions
            .Take(5)
            .Select(t => new RecentStockTransactionDto
            {
                Id = t.Id,
                ProductName = t.Product?.Name ?? string.Empty,
                TransactionType = t.TransactionType,
                Quantity = t.Quantity,
                PreviousStock = t.PreviousStock,
                NewStock = t.NewStock,
                CreatedAt = t.CreatedAt
            });
    }
}