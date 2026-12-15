using System.ComponentModel.DataAnnotations;

namespace InventoryPro.Application.DTOs.Products;

public class UpdateProductDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    [Required]
    [StringLength(50)]
    public string SKU { get; set; } = string.Empty;

    [Range(typeof(decimal), "0.01", "999999999")]
    public decimal UnitPrice { get; set; }

    [Range(0, int.MaxValue)]
    public int QuantityInStock { get; set; }

    [Range(0, int.MaxValue)]
    public int MinimumStockLevel { get; set; }

    [Range(1, int.MaxValue)]
    public int CategoryId { get; set; }

    public string? ImageUrl { get; set; }
}
