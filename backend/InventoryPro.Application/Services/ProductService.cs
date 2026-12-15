using InventoryPro.Application.DTOs.Products;
using InventoryPro.Application.Interfaces.Repositories;
using InventoryPro.Application.Interfaces.Services;
using InventoryPro.Core.Entities;

namespace InventoryPro.Application.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;

    public ProductService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
    }

    public async Task<IEnumerable<ProductDto>> GetAllAsync()
    {
        var products = await _productRepository.GetAllAsync();

        return products.Select(MapToDto);
    }

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);

        return product == null ? null : MapToDto(product);
    }

    public async Task<ProductDto> CreateAsync(CreateProductDto dto)
    {
        var sku = dto.SKU.Trim();

        if (await _productRepository.GetBySkuAsync(sku) != null)
            throw new InvalidOperationException(
                "A product with this SKU already exists.");

        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId);

        if (category == null)
            throw new InvalidOperationException("Category not found.");

        var product = new Product
        {
            Name = dto.Name.Trim(),
            Description = dto.Description?.Trim(),
            SKU = sku,
            UnitPrice = dto.UnitPrice,
            QuantityInStock = dto.QuantityInStock,
            MinimumStockLevel = dto.MinimumStockLevel,
            CategoryId = dto.CategoryId,
            ImageUrl = dto.ImageUrl
        };

        var createdProduct = await _productRepository.AddAsync(product);

        createdProduct.Category = category;

        return MapToDto(createdProduct);
    }

    public async Task<bool> UpdateAsync(int id, UpdateProductDto dto)
    {
        var product = await _productRepository.GetByIdAsync(id);

        if (product == null)
            return false;

        var sku = dto.SKU.Trim();

        var existingProduct = await _productRepository.GetBySkuAsync(sku);

        if (existingProduct != null && existingProduct.Id != id)
            throw new InvalidOperationException(
                "A product with this SKU already exists.");

        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId);

        if (category == null)
            throw new InvalidOperationException("Category not found.");

        product.Name = dto.Name.Trim();
        product.Description = dto.Description?.Trim();
        product.SKU = sku;
        product.UnitPrice = dto.UnitPrice;
        product.QuantityInStock = dto.QuantityInStock;
        product.MinimumStockLevel = dto.MinimumStockLevel;
        product.CategoryId = dto.CategoryId;
        product.ImageUrl = dto.ImageUrl;

        await _productRepository.UpdateAsync(product);

        product.Category = category;

        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);

        if (product == null)
            return false;

        await _productRepository.DeleteAsync(product);

        return true;
    }

    private static ProductDto MapToDto(Product product)
    {
        return new ProductDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            SKU = product.SKU,
            UnitPrice = product.UnitPrice,
            QuantityInStock = product.QuantityInStock,
            MinimumStockLevel = product.MinimumStockLevel,
            CategoryId = product.CategoryId,
            CategoryName = product.Category?.Name,
            ImageUrl = product.ImageUrl,
            CreatedAt = product.CreatedAt
        };
    }
}