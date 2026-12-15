using InventoryPro.Application.DTOs.Users;
using InventoryPro.Application.Interfaces.Repositories;
using InventoryPro.Application.Interfaces.Services;
using InventoryPro.Core.Entities;
using Microsoft.AspNetCore.Identity;

namespace InventoryPro.Application.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher<User> _passwordHasher;

    public UserService(
        IUserRepository userRepository,
        IPasswordHasher<User> passwordHasher)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
    }

    public async Task<List<UserResponseDto>> GetAllAsync()
    {
        var users = await _userRepository.GetAllAsync();

        return users.Select(MapToResponse).ToList();
    }

    public async Task<UserResponseDto?> GetByIdAsync(int id)
    {
        var user = await _userRepository.GetByIdAsync(id);

        return user == null ? null : MapToResponse(user);
    }

    public async Task<UserResponseDto> CreateAsync(CreateUserDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();

        var existingUser = await _userRepository.GetByEmailAsync(email);

        if (existingUser != null)
            throw new InvalidOperationException("Email already exists.");

        var user = new User
        {
            FullName = dto.FullName.Trim(),
            Email = email,
            Role = dto.Role,
            IsActive = true
        };

        user.PasswordHash = _passwordHasher.HashPassword(
            user, dto.Password);

        var createdUser = await _userRepository.AddAsync(user);

        return MapToResponse(createdUser);
    }

    public async Task<UserResponseDto?> UpdateAsync(
        int id, UpdateUserDto dto)
    {
        var user = await _userRepository.GetByIdAsync(id);

        if (user == null)
            return null;

        var email = dto.Email.Trim().ToLowerInvariant();

        var existingUser = await _userRepository.GetByEmailAsync(email);

        if (existingUser != null && existingUser.Id != id)
            throw new InvalidOperationException("Email already exists.");

        user.FullName = dto.FullName.Trim();
        user.Email = email;
        user.Role = dto.Role;
        user.IsActive = dto.IsActive;

        var updatedUser = await _userRepository.UpdateAsync(user);

        return MapToResponse(updatedUser);
    }

    private static UserResponseDto MapToResponse(User user)
    {
        return new UserResponseDto
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role,
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt
        };
    }
}