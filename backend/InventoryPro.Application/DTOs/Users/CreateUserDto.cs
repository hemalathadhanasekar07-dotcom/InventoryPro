using System.ComponentModel.DataAnnotations;

namespace InventoryPro.Application.DTOs.Users;

public class CreateUserDto
{
    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(Admin|Staff)$",
        ErrorMessage = "Role must be Admin or Staff.")]
    public string Role { get; set; } = "Staff";
}