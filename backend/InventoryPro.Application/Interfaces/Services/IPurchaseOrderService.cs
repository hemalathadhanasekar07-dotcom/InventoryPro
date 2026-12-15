using InventoryPro.Application.DTOs.PurchaseOrders;

namespace InventoryPro.Application.Interfaces.Services;

public interface IPurchaseOrderService
{
    Task<IEnumerable<PurchaseOrderDto>> GetAllAsync();

    Task<PurchaseOrderDto?> GetByIdAsync(int id);

    Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto);
}