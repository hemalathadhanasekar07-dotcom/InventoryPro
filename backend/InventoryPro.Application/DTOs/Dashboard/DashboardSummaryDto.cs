namespace InventoryPro.Application.DTOs.Dashboard;

public class DashboardSummaryDto
{
    public int TotalProducts { get; set; }
    public int TotalSuppliers { get; set; }
    public int TotalStockUnits { get; set; }
    public int LowStockProducts { get; set; }
    public int OutOfStockProducts { get; set; }
}