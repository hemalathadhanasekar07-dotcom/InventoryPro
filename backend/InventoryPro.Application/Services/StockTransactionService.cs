using InventoryPro.Application.DTOs.StockTransactions;
using InventoryPro.Application.Interfaces.Repositories;
using InventoryPro.Application.Interfaces.Services;
using InventoryPro.Core.Entities;

namespace InventoryPro.Application.Services;

public class StockTransactionService : IStockTransactionService
{
    private readonly IStockTransactionRepository _transactionRepository;
    private readonly IProductRepository _productRepository;

    public StockTransactionService(
        IStockTransactionRepository transactionRepository,
        IProductRepository productRepository)
    {
        _transactionRepository = transactionRepository;
        _productRepository = productRepository;
    }

    public async Task<IEnumerable<StockTransactionDto>> GetAllAsync()
    {
        var transactions = await _transactionRepository.GetAllAsync();

        return transactions.Select(MapToDto);
    }

    public async Task<StockTransactionDto?> GetByIdAsync(int id)
    {
        var transaction = await _transactionRepository.GetByIdAsync(id);

        return transaction == null ? null : MapToDto(transaction);
    }

    public async Task<IEnumerable<StockTransactionDto>> GetByProductIdAsync(int productId)
    {
        var transactions = await _transactionRepository.GetAllAsync();

        return transactions
            .Where(t => t.ProductId == productId)
            .Select(MapToDto);
    }

    public async Task<StockTransactionDto> CreateAsync(CreateStockTransactionDto dto)
    {
        var product = await _productRepository.GetByIdAsync(dto.ProductId);

        if (product == null)
        {
            throw new InvalidOperationException("Product not found.");
        }

        int previousStock = product.QuantityInStock;
        int newStock;

        if (dto.TransactionType == "StockIn")
        {
            newStock = previousStock + dto.Quantity;
        }
        else if (dto.TransactionType == "StockOut")
        {
            if (dto.Quantity > previousStock)
            {
                throw new InvalidOperationException(
                    "Insufficient stock. Stock cannot become negative.");
            }

            newStock = previousStock - dto.Quantity;
        }
        else
        {
            throw new InvalidOperationException("Invalid transaction type.");
        }

        product.QuantityInStock = newStock;

        await _productRepository.UpdateAsync(product);

        var transaction = new StockTransaction
        {
            ProductId = product.Id,
            TransactionType = dto.TransactionType,
            Quantity = dto.Quantity,
            PreviousStock = previousStock,
            NewStock = newStock,
            Notes = dto.Notes?.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        var savedTransaction = await _transactionRepository.AddAsync(transaction);

        savedTransaction.Product = product;

        return MapToDto(savedTransaction);
    }

    public async Task<StockSummaryDto> GetStockSummaryAsync()
    {
        var products = (await _productRepository.GetAllAsync()).ToList();

        return new StockSummaryDto
        {
            TotalProducts = products.Count,
            TotalStockUnits = products.Sum(p => p.QuantityInStock),
            LowStockProducts = products.Count(p =>
                p.QuantityInStock > 0 &&
                p.QuantityInStock <= p.MinimumStockLevel),
            OutOfStockProducts = products.Count(p =>
                p.QuantityInStock == 0)
        };
    }

    private static StockTransactionDto MapToDto(StockTransaction transaction)
    {
        return new StockTransactionDto
        {
            Id = transaction.Id,
            ProductId = transaction.ProductId,
            ProductName = transaction.Product?.Name ?? string.Empty,
            TransactionType = transaction.TransactionType,
            Quantity = transaction.Quantity,
            PreviousStock = transaction.PreviousStock,
            NewStock = transaction.NewStock,
            Notes = transaction.Notes,
            CreatedAt = transaction.CreatedAt
        };
    }
}