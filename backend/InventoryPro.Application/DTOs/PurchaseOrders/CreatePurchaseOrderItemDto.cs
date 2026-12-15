using System.ComponentModel.DataAnnotations;

namespace InventoryPro.Application.DTOs.PurchaseOrders;

public class CreatePurchaseOrderItemDto
{
    [Range(1, int.MaxValue)]
    public int ProductId { get; set; }

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }

    [Range(typeof(decimal), "0.01", "999999999")]
    public decimal UnitPrice { get; set; }
}