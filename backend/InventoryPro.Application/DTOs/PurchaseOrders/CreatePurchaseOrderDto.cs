using System.ComponentModel.DataAnnotations;

namespace InventoryPro.Application.DTOs.PurchaseOrders;

public class CreatePurchaseOrderDto
{
    [Range(1, int.MaxValue)]
    public int SupplierId { get; set; }

    public DateTime? ExpectedDeliveryDate { get; set; }

    public string? Notes { get; set; }

    [Required]
    [MinLength(1, ErrorMessage = "At least one purchase order item is required.")]
    public List<CreatePurchaseOrderItemDto> Items { get; set; }
        = new List<CreatePurchaseOrderItemDto>();
}