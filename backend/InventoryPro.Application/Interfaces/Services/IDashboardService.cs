using InventoryPro.Application.DTOs.Dashboard;

namespace InventoryPro.Application.Interfaces.Services;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();

    Task<IEnumerable<RecentStockTransactionDto>>
        GetRecentTransactionsAsync();
}