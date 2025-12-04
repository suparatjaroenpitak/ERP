using ERP.Domain.Enums;

namespace ERP.Application.DTOs.Inventory;

#region Item DTOs

public class ItemDto
{
    public Guid Id { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public ItemType Type { get; set; }
    public string TypeName { get; set; } = string.Empty;
    public Guid? CategoryId { get; set; }
    public string? CategoryName { get; set; }
    public string BaseUnitOfMeasure { get; set; } = "PCS";
    public string? Barcode { get; set; }
    public decimal? StandardCost { get; set; }
    public decimal? SalesPrice { get; set; }
    public decimal MinStockLevel { get; set; }
    public decimal MaxStockLevel { get; set; }
    public decimal ReorderPoint { get; set; }
    public decimal CurrentStock { get; set; }
    public decimal AvailableStock { get; set; }
    public bool IsActive { get; set; }
    public string? ImageUrl { get; set; }
}

public class CreateItemRequest
{
    public string ItemCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public ItemType Type { get; set; } = ItemType.RawMaterial;
    public Guid? CategoryId { get; set; }
    public string BaseUnitOfMeasure { get; set; } = "PCS";
    public string? PurchaseUnitOfMeasure { get; set; }
    public string? SalesUnitOfMeasure { get; set; }
    public string? Barcode { get; set; }
    public string? SKU { get; set; }
    public decimal? StandardCost { get; set; }
    public decimal? SalesPrice { get; set; }
    public decimal MinStockLevel { get; set; }
    public decimal MaxStockLevel { get; set; }
    public decimal ReorderPoint { get; set; }
    public decimal ReorderQuantity { get; set; }
    public int? LeadTimeDays { get; set; }
    public bool TrackLot { get; set; } = false;
    public bool TrackSerial { get; set; } = false;
    public bool TrackExpiry { get; set; } = false;
    public string? Notes { get; set; }
}

public class UpdateItemRequest : CreateItemRequest
{
    public Guid Id { get; set; }
    public bool IsActive { get; set; } = true;
}

public class ItemStockDto
{
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public List<WarehouseStockDto> WarehouseStocks { get; set; } = new();
    public decimal TotalQuantity { get; set; }
    public decimal TotalAvailable { get; set; }
    public decimal TotalReserved { get; set; }
}

public class WarehouseStockDto
{
    public Guid WarehouseId { get; set; }
    public string WarehouseCode { get; set; } = string.Empty;
    public string WarehouseName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal Reserved { get; set; }
    public decimal Available { get; set; }
    public List<LocationStockDto>? LocationStocks { get; set; }
}

public class LocationStockDto
{
    public Guid? LocationId { get; set; }
    public string? LocationCode { get; set; }
    public string? LotNumber { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public decimal Quantity { get; set; }
    public decimal Available { get; set; }
}

#endregion

#region Category DTOs

public class ItemCategoryDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public Guid? ParentCategoryId { get; set; }
    public string? ParentCategoryName { get; set; }
    public int ItemCount { get; set; }
    public bool IsActive { get; set; }
    public List<ItemCategoryDto>? SubCategories { get; set; }
}

public class CreateItemCategoryRequest
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public Guid? ParentCategoryId { get; set; }
    public string? Description { get; set; }
}

#endregion

#region Warehouse DTOs

public class WarehouseDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Address { get; set; }
    public string? ContactPerson { get; set; }
    public string? Phone { get; set; }
    public bool IsDefault { get; set; }
    public bool IsActive { get; set; }
    public int LocationCount { get; set; }
    public int ItemCount { get; set; }
}

public class CreateWarehouseRequest
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Address { get; set; }
    public string? ContactPerson { get; set; }
    public string? Phone { get; set; }
    public bool IsDefault { get; set; } = false;
    public string? Notes { get; set; }
}

public class LocationDto
{
    public Guid Id { get; set; }
    public Guid WarehouseId { get; set; }
    public string WarehouseName { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Zone { get; set; }
    public string? Aisle { get; set; }
    public string? Rack { get; set; }
    public string? Level { get; set; }
    public bool IsDefault { get; set; }
    public bool IsActive { get; set; }
}

public class CreateLocationRequest
{
    public Guid WarehouseId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Zone { get; set; }
    public string? Aisle { get; set; }
    public string? Rack { get; set; }
    public string? Level { get; set; }
    public string? Bin { get; set; }
    public bool IsDefault { get; set; } = false;
    public bool IsQCLocation { get; set; } = false;
    public bool IsScrapLocation { get; set; } = false;
}

#endregion

#region Stock Transaction DTOs

public class StockTransactionDto
{
    public Guid Id { get; set; }
    public string TransactionNumber { get; set; } = string.Empty;
    public DateTime TransactionDate { get; set; }
    public StockTransactionType Type { get; set; }
    public string TypeName { get; set; } = string.Empty;
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public Guid WarehouseId { get; set; }
    public string WarehouseName { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal? UnitCost { get; set; }
    public decimal BalanceBefore { get; set; }
    public decimal BalanceAfter { get; set; }
    public string? ReferenceType { get; set; }
    public string? ReferenceNumber { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
}

public class StockReceiveRequest
{
    public DateTime TransactionDate { get; set; } = DateTime.Today;
    public Guid ItemId { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal? UnitCost { get; set; }
    public string? LotNumber { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public string? ReferenceType { get; set; }
    public string? ReferenceNumber { get; set; }
    public Guid? ReferenceId { get; set; }
    public string? Notes { get; set; }
}

public class StockIssueRequest
{
    public DateTime TransactionDate { get; set; } = DateTime.Today;
    public Guid ItemId { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public string? ReferenceType { get; set; }
    public string? ReferenceNumber { get; set; }
    public Guid? ReferenceId { get; set; }
    public string? Notes { get; set; }
}

public class StockAdjustmentRequest
{
    public DateTime TransactionDate { get; set; } = DateTime.Today;
    public Guid ItemId { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public decimal NewQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public StockAdjustmentReason Reason { get; set; }
    public string? Notes { get; set; }
}

#endregion

#region Stock Transfer DTOs

public class StockTransferDto
{
    public Guid Id { get; set; }
    public string TransferNumber { get; set; } = string.Empty;
    public DateTime TransferDate { get; set; }
    public Guid FromWarehouseId { get; set; }
    public string FromWarehouseName { get; set; } = string.Empty;
    public Guid ToWarehouseId { get; set; }
    public string ToWarehouseName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public List<StockTransferLineDto> Lines { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
}

public class StockTransferLineDto
{
    public Guid Id { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal TransferQuantity { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
}

public class CreateStockTransferRequest
{
    public DateTime TransferDate { get; set; } = DateTime.Today;
    public Guid FromWarehouseId { get; set; }
    public Guid ToWarehouseId { get; set; }
    public string? Notes { get; set; }
    public List<CreateStockTransferLineRequest> Lines { get; set; } = new();
}

public class CreateStockTransferLineRequest
{
    public Guid ItemId { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public Guid? FromLocationId { get; set; }
    public Guid? ToLocationId { get; set; }
}

#endregion
