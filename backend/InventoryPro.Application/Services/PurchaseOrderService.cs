using InventoryPro.Application.DTOs.PurchaseOrders;
using InventoryPro.Application.Interfaces.Repositories;
using InventoryPro.Application.Interfaces.Services;
using InventoryPro.Core.Entities;

namespace InventoryPro.Application.Services;

public class PurchaseOrderService : IPurchaseOrderService
{
    private readonly IPurchaseOrderRepository _purchaseOrderRepository;
    private readonly ISupplierRepository _supplierRepository;
    private readonly IProductRepository _productRepository;

    public PurchaseOrderService(
        IPurchaseOrderRepository purchaseOrderRepository,
        ISupplierRepository supplierRepository,
        IProductRepository productRepository)
    {
        _purchaseOrderRepository = purchaseOrderRepository;
        _supplierRepository = supplierRepository;
        _productRepository = productRepository;
    }

    public async Task<IEnumerable<PurchaseOrderDto>> GetAllAsync()
    {
        var orders = await _purchaseOrderRepository.GetAllAsync();

        return orders.Select(MapToDto);
    }

    public async Task<PurchaseOrderDto?> GetByIdAsync(int id)
    {
        var order = await _purchaseOrderRepository.GetByIdAsync(id);

        return order == null ? null : MapToDto(order);
    }

    public async Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto)
    {
        var supplier = await _supplierRepository.GetByIdAsync(dto.SupplierId);

        if (supplier == null)
        {
            throw new InvalidOperationException("Supplier not found.");
        }

        var order = new PurchaseOrder
        {
            OrderNumber = $"PO-{DateTime.UtcNow:yyyyMMddHHmmssfff}",
            SupplierId = dto.SupplierId,
            OrderDate = DateTime.UtcNow,
            ExpectedDeliveryDate = dto.ExpectedDeliveryDate,
            Status = "Pending",
            Notes = dto.Notes?.Trim()
        };

        foreach (var itemDto in dto.Items)
        {
            var product = await _productRepository.GetByIdAsync(itemDto.ProductId);

            if (product == null)
            {
                throw new InvalidOperationException(
                    $"Product with ID {itemDto.ProductId} not found.");
            }

            var totalPrice = itemDto.Quantity * itemDto.UnitPrice;

            order.Items.Add(new PurchaseOrderItem
            {
                ProductId = itemDto.ProductId,
                Quantity = itemDto.Quantity,
                UnitPrice = itemDto.UnitPrice,
                TotalPrice = totalPrice
            });

            order.TotalAmount += totalPrice;
        }

        var createdOrder = await _purchaseOrderRepository.AddAsync(order);

        var savedOrder = await _purchaseOrderRepository.GetByIdAsync(createdOrder.Id);

        return MapToDto(savedOrder!);
    }

    private static PurchaseOrderDto MapToDto(PurchaseOrder order)
    {
        return new PurchaseOrderDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            SupplierId = order.SupplierId,
            SupplierName = order.Supplier?.Name ?? string.Empty,
            OrderDate = order.OrderDate,
            ExpectedDeliveryDate = order.ExpectedDeliveryDate,
            Status = order.Status,
            TotalAmount = order.TotalAmount,
            Notes = order.Notes,

            Items = order.Items.Select(item => new PurchaseOrderItemDto
            {
                Id = item.Id,
                ProductId = item.ProductId,
                ProductName = item.Product?.Name ?? string.Empty,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
                TotalPrice = item.TotalPrice
            }).ToList()
        };
    }
}