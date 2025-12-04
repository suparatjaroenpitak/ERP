using ERP.Application.DTOs.Inventory;
using ERP.Application.DTOs.Common;

namespace ERP.Application.Interfaces;

public interface IInventoryService
{
    // Items
    Task<ApiResponse<ItemDto>> GetItemByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<ItemDto>>> GetItemsAsync(ItemFilterDto filter);
    Task<ApiResponse<ItemDto>> CreateItemAsync(CreateItemRequest dto);
    Task<ApiResponse<ItemDto>> UpdateItemAsync(Guid id, UpdateItemRequest dto);
    Task<ApiResponse<bool>> DeleteItemAsync(Guid id);
    
    // Item Categories
    Task<ApiResponse<List<ItemCategoryDto>>> GetItemCategoriesAsync();
    Task<ApiResponse<ItemCategoryDto>> CreateItemCategoryAsync(CreateItemCategoryDto dto);
    Task<ApiResponse<ItemCategoryDto>> UpdateItemCategoryAsync(Guid id, UpdateItemCategoryDto dto);
    Task<ApiResponse<bool>> DeleteItemCategoryAsync(Guid id);
    
    // Warehouses
    Task<ApiResponse<WarehouseDto>> GetWarehouseByIdAsync(Guid id);
    Task<ApiResponse<List<WarehouseDto>>> GetWarehousesAsync();
    Task<ApiResponse<WarehouseDto>> CreateWarehouseAsync(CreateWarehouseDto dto);
    Task<ApiResponse<WarehouseDto>> UpdateWarehouseAsync(Guid id, UpdateWarehouseDto dto);
    Task<ApiResponse<bool>> DeleteWarehouseAsync(Guid id);
    
    // Locations
    Task<ApiResponse<LocationDto>> GetLocationByIdAsync(Guid id);
    Task<ApiResponse<List<LocationDto>>> GetLocationsByWarehouseAsync(Guid warehouseId);
    Task<ApiResponse<LocationDto>> CreateLocationAsync(CreateLocationDto dto);
    Task<ApiResponse<LocationDto>> UpdateLocationAsync(Guid id, UpdateLocationDto dto);
    Task<ApiResponse<bool>> DeleteLocationAsync(Guid id);
    
    // Stock Management
    Task<ApiResponse<StockBalanceDto>> GetStockBalanceAsync(Guid itemId, Guid? warehouseId = null);
    Task<ApiResponse<List<StockBalanceDto>>> GetLowStockItemsAsync();
    Task<ApiResponse<List<StockTransactionDto>>> GetStockTransactionsAsync(Guid itemId, DateTime? fromDate = null, DateTime? toDate = null);
    
    // Stock Transactions
    Task<ApiResponse<StockTransactionDto>> CreateStockReceiptAsync(CreateStockTransactionDto dto);
    Task<ApiResponse<StockTransactionDto>> CreateStockIssueAsync(CreateStockTransactionDto dto);
    Task<ApiResponse<StockTransactionDto>> CreateStockTransferAsync(CreateStockTransferDto dto);
    Task<ApiResponse<StockTransactionDto>> CreateStockAdjustmentAsync(CreateStockAdjustmentDto dto);
    
    // Stock Count
    Task<ApiResponse<StockCountDto>> CreateStockCountAsync(CreateStockCountDto dto);
    Task<ApiResponse<StockCountDto>> UpdateStockCountAsync(Guid id, UpdateStockCountDto dto);
    Task<ApiResponse<bool>> ApproveStockCountAsync(Guid id);
}

// Additional DTOs for Inventory
public class ItemFilterDto
{
    public string? SearchTerm { get; set; }
    public Guid? CategoryId { get; set; }
    public bool? IsActive { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateItemCategoryDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public Guid? ParentCategoryId { get; set; }
}

public class UpdateItemCategoryDto : CreateItemCategoryDto
{
    public bool IsActive { get; set; } = true;
}

public class CreateWarehouseDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Address { get; set; }
}

public class UpdateWarehouseDto : CreateWarehouseDto
{
    public bool IsActive { get; set; } = true;
}

public class WarehouseDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Address { get; set; }
    public bool IsActive { get; set; }
}

public class CreateLocationDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid WarehouseId { get; set; }
}

public class UpdateLocationDto : CreateLocationDto
{
    public bool IsActive { get; set; } = true;
}

public class LocationDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid WarehouseId { get; set; }
    public string WarehouseName { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

public class StockBalanceDto
{
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public Guid? WarehouseId { get; set; }
    public string? WarehouseName { get; set; }
    public decimal OnHandQty { get; set; }
    public decimal ReservedQty { get; set; }
    public decimal AvailableQty { get; set; }
    public decimal ReorderPoint { get; set; }
    public string Unit { get; set; } = string.Empty;
}

public class CreateStockTransactionDto
{
    public Guid ItemId { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public decimal Quantity { get; set; }
    public string? LotNumber { get; set; }
    public string? Notes { get; set; }
}

public class CreateStockTransferDto
{
    public Guid ItemId { get; set; }
    public Guid FromWarehouseId { get; set; }
    public Guid? FromLocationId { get; set; }
    public Guid ToWarehouseId { get; set; }
    public Guid? ToLocationId { get; set; }
    public decimal Quantity { get; set; }
    public string? LotNumber { get; set; }
    public string? Notes { get; set; }
}

public class CreateStockAdjustmentDto
{
    public Guid ItemId { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public decimal NewQuantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

public class StockCountDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime CountDate { get; set; }
    public Guid WarehouseId { get; set; }
    public string WarehouseName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public List<StockCountLineDto> Lines { get; set; } = new();
}

public class StockCountLineDto
{
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal SystemQty { get; set; }
    public decimal CountedQty { get; set; }
    public decimal Variance { get; set; }
}

public class CreateStockCountDto
{
    public Guid WarehouseId { get; set; }
    public DateTime CountDate { get; set; }
    public List<CreateStockCountLineDto> Lines { get; set; } = new();
}

public class CreateStockCountLineDto
{
    public Guid ItemId { get; set; }
    public decimal CountedQty { get; set; }
}

public class UpdateStockCountDto
{
    public List<CreateStockCountLineDto> Lines { get; set; } = new();
}
