using InventoryPro.Core.Entities;

namespace InventoryPro.Application.Interfaces.Repositories;

public interface IPurchaseOrderRepository
{
    Task<IEnumerable<PurchaseOrder>> GetAllAsync();

    Task<PurchaseOrder?> GetByIdAsync(int id);

    Task<PurchaseOrder> AddAsync(PurchaseOrder purchaseOrder);
}