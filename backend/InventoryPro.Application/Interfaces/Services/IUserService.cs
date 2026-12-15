using InventoryPro.Application.DTOs.Users;

namespace InventoryPro.Application.Interfaces.Services;

public interface IUserService
{
    Task<List<UserResponseDto>> GetAllAsync();

    Task<UserResponseDto?> GetByIdAsync(int id);

    Task<UserResponseDto> CreateAsync(CreateUserDto dto);

    Task<UserResponseDto?> UpdateAsync(int id, UpdateUserDto dto);
}