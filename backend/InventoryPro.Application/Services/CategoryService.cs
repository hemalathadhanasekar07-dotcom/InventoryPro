
using InventoryPro.Application.DTOs.Categories;
using InventoryPro.Application.Interfaces.Repositories;
using InventoryPro.Application.Interfaces.Services;
using InventoryPro.Core.Entities;

namespace InventoryPro.Application.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    public async Task<IEnumerable<CategoryDto>> GetAllAsync()
    {
        var categories = await _categoryRepository.GetAllAsync();

        return categories.Select(category => new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description
        });
    }

    public async Task<CategoryDto?> GetByIdAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);

        if (category == null)
            return null;

        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description
        };
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryDto dto)
    {
        var name = dto.Name.Trim();

        var existingCategory =
            await _categoryRepository.GetByNameAsync(name);

        if (existingCategory != null)
            throw new InvalidOperationException(
                "A category with this name already exists.");

        var category = new Category
        {
            Name = name,
            Description = dto.Description?.Trim()
        };

        var createdCategory =
            await _categoryRepository.AddAsync(category);

        return new CategoryDto
        {
            Id = createdCategory.Id,
            Name = createdCategory.Name,
            Description = createdCategory.Description
        };
    }

    public async Task<bool> UpdateAsync(int id, UpdateCategoryDto dto)
    {
        var category = await _categoryRepository.GetByIdAsync(id);

        if (category == null)
            return false;

        var name = dto.Name.Trim();

        var existingCategory =
            await _categoryRepository.GetByNameAsync(name);

        if (existingCategory != null && existingCategory.Id != id)
            throw new InvalidOperationException(
                "A category with this name already exists.");

        category.Name = name;
        category.Description = dto.Description?.Trim();

        await _categoryRepository.UpdateAsync(category);

        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);

        if (category == null)
            return false;

        if (await _categoryRepository.HasProductsAsync(id))
            throw new InvalidOperationException(
                "Cannot delete a category that contains products.");

        await _categoryRepository.DeleteAsync(category);

        return true;
    }
}
