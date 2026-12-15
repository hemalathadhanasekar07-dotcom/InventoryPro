using System.ComponentModel.DataAnnotations;

namespace InventoryPro.Application.DTOs.Categories;

public class CreateCategoryDto
{
    [Required]
    [StringLength(450)]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }
}