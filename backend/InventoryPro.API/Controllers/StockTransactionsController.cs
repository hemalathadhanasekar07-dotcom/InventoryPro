using InventoryPro.Application.DTOs.StockTransactions;
using InventoryPro.Application.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace InventoryPro.API.Controllers;
[Authorize]
[Route("api/[controller]")]
[ApiController]
public class StockTransactionsController : ControllerBase
{
    private readonly IStockTransactionService _stockTransactionService;

    public StockTransactionsController(
        IStockTransactionService stockTransactionService)
    {
        _stockTransactionService = stockTransactionService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var transactions = await _stockTransactionService.GetAllAsync();
        return Ok(transactions);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var transaction = await _stockTransactionService.GetByIdAsync(id);

        if (transaction == null)
        {
            return NotFound(new { message = "Stock transaction not found." });
        }

        return Ok(transaction);
    }

    [HttpGet("Product/{productId:int}")]
    public async Task<IActionResult> GetByProductId(int productId)
    {
        var transactions =
            await _stockTransactionService.GetByProductIdAsync(productId);

        return Ok(transactions);
    }

    [HttpGet("Summary")]
    public async Task<IActionResult> GetStockSummary()
    {
        var summary = await _stockTransactionService.GetStockSummaryAsync();
        return Ok(summary);
    }

    [HttpPost("StockIn")]
    public async Task<IActionResult> StockIn(
        [FromBody] CreateStockTransactionDto dto)
    {
        dto.TransactionType = "StockIn";

        try
        {
            var transaction = await _stockTransactionService.CreateAsync(dto);
            return Ok(transaction);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPost("StockOut")]
    public async Task<IActionResult> StockOut(
        [FromBody] CreateStockTransactionDto dto)
    {
        dto.TransactionType = "StockOut";

        try
        {
            var transaction = await _stockTransactionService.CreateAsync(dto);
            return Ok(transaction);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }
}