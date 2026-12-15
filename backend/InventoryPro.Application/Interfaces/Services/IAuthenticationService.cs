using InventoryPro.Application.DTOs.Authentication;

namespace InventoryPro.Application.Interfaces.Services;

public interface IAuthenticationService
{
    Task<LoginResponseDto?> LoginAsync(LoginRequestDto dto);
}