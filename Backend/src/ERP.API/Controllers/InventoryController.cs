using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ERP.Application.DTOs.Common;
using ERP.Application.DTOs.Inventory;
using ERP.Application.Interfaces;
using ERP.API.Attributes;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InventoryController : ControllerBase
{
    private readonly IInventoryService _inventoryService;
    private readonly ILogger<InventoryController> _logger;

    public InventoryController(IInventoryService inventoryService, ILogger<InventoryController> logger)
    {
        _inventoryService = inventoryService;
        _logger = logger;
    }

    #region Items

    /// <summary>
    /// Get all items with pagination and filtering
    /// </summary>
    [HttpGet("items")]
    [RequirePermission("inventory.item.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<ItemDto>>>> GetItems([FromQuery] FilterParams filter)
    {
        var result = await _inventoryService.GetItemsAsync(filter);
        return Ok(ApiResponse<PagedResult<ItemDto>>.Ok(result));
    }

    /// <summary>
    /// Get item by ID
    /// </summary>
    [HttpGet("items/{id}")]
    [RequirePermission("inventory.item.view")]
    public async Task<ActionResult<ApiResponse<ItemDto>>> GetItem(Guid id)
    {
        var result = await _inventoryService.GetItemByIdAsync(id);
        if (result == null)
            return NotFound(ApiResponse<ItemDto>.Error("Item not found", 404));
        return Ok(ApiResponse<ItemDto>.Ok(result));
    }

    /// <summary>
    /// Get item stock across all warehouses
    /// </summary>
    [HttpGet("items/{id}/stock")]
    [RequirePermission("inventory.item.view")]
    public async Task<ActionResult<ApiResponse<ItemStockDto>>> GetItemStock(Guid id)
    {
        var result = await _inventoryService.GetItemStockAsync(id);
        if (result == null)
            return NotFound(ApiResponse<ItemStockDto>.Error("Item not found", 404));
        return Ok(ApiResponse<ItemStockDto>.Ok(result));
    }

    /// <summary>
    /// Create a new item
    /// </summary>
    [HttpPost("items")]
    [RequirePermission("inventory.item.create")]
    public async Task<ActionResult<ApiResponse<ItemDto>>> CreateItem([FromBody] CreateItemRequest request)
    {
        try
        {
            var result = await _inventoryService.CreateItemAsync(request);
            return CreatedAtAction(nameof(GetItem), new { id = result.Id },
                ApiResponse<ItemDto>.Created(result, "Item created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ItemDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Update item
    /// </summary>
    [HttpPut("items/{id}")]
    [RequirePermission("inventory.item.edit")]
    public async Task<ActionResult<ApiResponse<ItemDto>>> UpdateItem(Guid id, [FromBody] UpdateItemRequest request)
    {
        if (id != request.Id)
            return BadRequest(ApiResponse<ItemDto>.Error("ID mismatch"));

        try
        {
            var result = await _inventoryService.UpdateItemAsync(request);
            return Ok(ApiResponse<ItemDto>.Ok(result, "Item updated successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ItemDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Delete item
    /// </summary>
    [HttpDelete("items/{id}")]
    [RequirePermission("inventory.item.delete")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteItem(Guid id)
    {
        try
        {
            await _inventoryService.DeleteItemAsync(id);
            return Ok(ApiResponse<bool>.Ok(true, "Item deleted successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<bool>.Error(ex.Message));
        }
    }

    #endregion

    #region Categories

    /// <summary>
    /// Get all item categories
    /// </summary>
    [HttpGet("categories")]
    [RequirePermission("inventory.category.view")]
    public async Task<ActionResult<ApiResponse<List<ItemCategoryDto>>>> GetCategories()
    {
        var result = await _inventoryService.GetCategoriesAsync();
        return Ok(ApiResponse<List<ItemCategoryDto>>.Ok(result));
    }

    /// <summary>
    /// Create a new category
    /// </summary>
    [HttpPost("categories")]
    [RequirePermission("inventory.category.create")]
    public async Task<ActionResult<ApiResponse<ItemCategoryDto>>> CreateCategory([FromBody] CreateItemCategoryRequest request)
    {
        try
        {
            var result = await _inventoryService.CreateCategoryAsync(request);
            return Ok(ApiResponse<ItemCategoryDto>.Created(result, "Category created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ItemCategoryDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Warehouses

    /// <summary>
    /// Get all warehouses
    /// </summary>
    [HttpGet("warehouses")]
    [RequirePermission("inventory.warehouse.view")]
    public async Task<ActionResult<ApiResponse<List<WarehouseDto>>>> GetWarehouses()
    {
        var result = await _inventoryService.GetWarehousesAsync();
        return Ok(ApiResponse<List<WarehouseDto>>.Ok(result));
    }

    /// <summary>
    /// Get warehouse by ID
    /// </summary>
    [HttpGet("warehouses/{id}")]
    [RequirePermission("inventory.warehouse.view")]
    public async Task<ActionResult<ApiResponse<WarehouseDto>>> GetWarehouse(Guid id)
    {
        var result = await _inventoryService.GetWarehouseByIdAsync(id);
        if (result == null)
            return NotFound(ApiResponse<WarehouseDto>.Error("Warehouse not found", 404));
        return Ok(ApiResponse<WarehouseDto>.Ok(result));
    }

    /// <summary>
    /// Create a new warehouse
    /// </summary>
    [HttpPost("warehouses")]
    [RequirePermission("inventory.warehouse.create")]
    public async Task<ActionResult<ApiResponse<WarehouseDto>>> CreateWarehouse([FromBody] CreateWarehouseRequest request)
    {
        try
        {
            var result = await _inventoryService.CreateWarehouseAsync(request);
            return CreatedAtAction(nameof(GetWarehouse), new { id = result.Id },
                ApiResponse<WarehouseDto>.Created(result, "Warehouse created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<WarehouseDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Get locations for a warehouse
    /// </summary>
    [HttpGet("warehouses/{warehouseId}/locations")]
    [RequirePermission("inventory.location.view")]
    public async Task<ActionResult<ApiResponse<List<LocationDto>>>> GetLocations(Guid warehouseId)
    {
        var result = await _inventoryService.GetLocationsByWarehouseAsync(warehouseId);
        return Ok(ApiResponse<List<LocationDto>>.Ok(result));
    }

    /// <summary>
    /// Create a new location
    /// </summary>
    [HttpPost("locations")]
    [RequirePermission("inventory.location.create")]
    public async Task<ActionResult<ApiResponse<LocationDto>>> CreateLocation([FromBody] CreateLocationRequest request)
    {
        try
        {
            var result = await _inventoryService.CreateLocationAsync(request);
            return Ok(ApiResponse<LocationDto>.Created(result, "Location created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<LocationDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Stock Transactions

    /// <summary>
    /// Get stock transactions (stock card)
    /// </summary>
    [HttpGet("transactions")]
    [RequirePermission("inventory.transaction.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<StockTransactionDto>>>> GetTransactions([FromQuery] FilterParams filter)
    {
        var result = await _inventoryService.GetTransactionsAsync(filter);
        return Ok(ApiResponse<PagedResult<StockTransactionDto>>.Ok(result));
    }

    /// <summary>
    /// Receive stock into inventory
    /// </summary>
    [HttpPost("receive")]
    [RequirePermission("inventory.transaction.create")]
    public async Task<ActionResult<ApiResponse<StockTransactionDto>>> ReceiveStock([FromBody] StockReceiveRequest request)
    {
        try
        {
            var result = await _inventoryService.ReceiveStockAsync(request);
            return Ok(ApiResponse<StockTransactionDto>.Created(result, "Stock received successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<StockTransactionDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Issue stock from inventory
    /// </summary>
    [HttpPost("issue")]
    [RequirePermission("inventory.transaction.create")]
    public async Task<ActionResult<ApiResponse<StockTransactionDto>>> IssueStock([FromBody] StockIssueRequest request)
    {
        try
        {
            var result = await _inventoryService.IssueStockAsync(request);
            return Ok(ApiResponse<StockTransactionDto>.Created(result, "Stock issued successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<StockTransactionDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Adjust stock quantity
    /// </summary>
    [HttpPost("adjust")]
    [RequirePermission("inventory.transaction.adjust")]
    public async Task<ActionResult<ApiResponse<StockTransactionDto>>> AdjustStock([FromBody] StockAdjustmentRequest request)
    {
        try
        {
            var result = await _inventoryService.AdjustStockAsync(request);
            return Ok(ApiResponse<StockTransactionDto>.Created(result, "Stock adjusted successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<StockTransactionDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Stock Transfers

    /// <summary>
    /// Get all stock transfers
    /// </summary>
    [HttpGet("transfers")]
    [RequirePermission("inventory.transfer.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<StockTransferDto>>>> GetTransfers([FromQuery] FilterParams filter)
    {
        var result = await _inventoryService.GetTransfersAsync(filter);
        return Ok(ApiResponse<PagedResult<StockTransferDto>>.Ok(result));
    }

    /// <summary>
    /// Create a stock transfer
    /// </summary>
    [HttpPost("transfers")]
    [RequirePermission("inventory.transfer.create")]
    public async Task<ActionResult<ApiResponse<StockTransferDto>>> CreateTransfer([FromBody] CreateStockTransferRequest request)
    {
        try
        {
            var result = await _inventoryService.CreateTransferAsync(request);
            return Ok(ApiResponse<StockTransferDto>.Created(result, "Stock transfer created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<StockTransferDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Confirm stock transfer (ship)
    /// </summary>
    [HttpPost("transfers/{id}/ship")]
    [RequirePermission("inventory.transfer.edit")]
    public async Task<ActionResult<ApiResponse<StockTransferDto>>> ShipTransfer(Guid id)
    {
        try
        {
            var result = await _inventoryService.ShipTransferAsync(id);
            return Ok(ApiResponse<StockTransferDto>.Ok(result, "Stock transfer shipped successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<StockTransferDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Receive stock transfer
    /// </summary>
    [HttpPost("transfers/{id}/receive")]
    [RequirePermission("inventory.transfer.edit")]
    public async Task<ActionResult<ApiResponse<StockTransferDto>>> ReceiveTransfer(Guid id)
    {
        try
        {
            var result = await _inventoryService.ReceiveTransferAsync(id);
            return Ok(ApiResponse<StockTransferDto>.Ok(result, "Stock transfer received successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<StockTransferDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Lookups

    /// <summary>
    /// Get item lookup list
    /// </summary>
    [HttpGet("lookups/items")]
    public async Task<ActionResult<ApiResponse<List<LookupItem>>>> GetItemLookup()
    {
        var result = await _inventoryService.GetItemLookupAsync();
        return Ok(ApiResponse<List<LookupItem>>.Ok(result));
    }

    /// <summary>
    /// Get warehouse lookup list
    /// </summary>
    [HttpGet("lookups/warehouses")]
    public async Task<ActionResult<ApiResponse<List<LookupItem>>>> GetWarehouseLookup()
    {
        var result = await _inventoryService.GetWarehouseLookupAsync();
        return Ok(ApiResponse<List<LookupItem>>.Ok(result));
    }

    #endregion

    #region Reports

    /// <summary>
    /// Get stock balance report
    /// </summary>
    [HttpGet("reports/stock-balance")]
    [RequirePermission("inventory.report.view")]
    public async Task<ActionResult<ApiResponse<List<ItemStockDto>>>> GetStockBalanceReport([FromQuery] Guid? warehouseId)
    {
        var result = await _inventoryService.GetStockBalanceReportAsync(warehouseId);
        return Ok(ApiResponse<List<ItemStockDto>>.Ok(result));
    }

    /// <summary>
    /// Get low stock items
    /// </summary>
    [HttpGet("reports/low-stock")]
    [RequirePermission("inventory.report.view")]
    public async Task<ActionResult<ApiResponse<List<ItemDto>>>> GetLowStockItems()
    {
        var result = await _inventoryService.GetLowStockItemsAsync();
        return Ok(ApiResponse<List<ItemDto>>.Ok(result));
    }

    #endregion
}
