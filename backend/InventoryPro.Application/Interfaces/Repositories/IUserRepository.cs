using InventoryPro.Core.Entities;

namespace InventoryPro.Application.Interfaces.Repositories;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByIdAsync(int id);
    Task<User> AddAsync(User user);
    Task<List<User>> GetAllAsync();
    Task<User> UpdateAsync(User user);

}