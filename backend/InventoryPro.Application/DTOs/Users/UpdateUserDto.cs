using System.ComponentModel.DataAnnotations;

namespace InventoryPro.Application.DTOs.Users;

public class UpdateUserDto
{
    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(Admin|Staff)$",
        ErrorMessage = "Role must be Admin or Staff.")]
    public string Role { get; set; } = "Staff";

    public bool IsActive { get; set; } = true;
}