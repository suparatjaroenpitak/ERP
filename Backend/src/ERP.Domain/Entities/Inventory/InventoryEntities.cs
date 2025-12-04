using ERP.Domain.Common;
using ERP.Domain.Entities.Production;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.Inventory;

/// <summary>
/// Item/Product master data
/// </summary>
public class Item : BaseCompanyEntity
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
    public decimal? PurchaseUnitConversion { get; set; }
    public decimal? SalesUnitConversion { get; set; }
    public string? Barcode { get; set; }
    public string? SKU { get; set; }
    public decimal? StandardCost { get; set; }
    public decimal? LastPurchasePrice { get; set; }
    public decimal? SalesPrice { get; set; }
    public decimal MinStockLevel { get; set; }
    public decimal MaxStockLevel { get; set; }
    public decimal ReorderPoint { get; set; }
    public decimal ReorderQuantity { get; set; }
    public int? LeadTimeDays { get; set; }
    public bool IsActive { get; set; } = true;
    public bool TrackLot { get; set; } = false;
    public bool TrackSerial { get; set; } = false;
    public bool TrackExpiry { get; set; } = false;
    public int? ShelfLifeDays { get; set; }
    public decimal? Weight { get; set; }
    public string? WeightUnit { get; set; }
    public decimal? Length { get; set; }
    public decimal? Width { get; set; }
    public decimal? Height { get; set; }
    public string? DimensionUnit { get; set; }
    public string? ImageUrl { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ItemCategory? Category { get; set; }
    public virtual ICollection<BillOfMaterial> BillOfMaterials { get; set; } = new List<BillOfMaterial>();
    public virtual ICollection<StockBalance> StockBalances { get; set; } = new List<StockBalance>();
    public virtual ICollection<ItemSupplier> ItemSuppliers { get; set; } = new List<ItemSupplier>();
}

/// <summary>
/// Item category
/// </summary>
public class ItemCategory : BaseCompanyEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public Guid? ParentCategoryId { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    
    // Navigation
    public virtual ItemCategory? ParentCategory { get; set; }
    public virtual ICollection<ItemCategory> SubCategories { get; set; } = new List<ItemCategory>();
    public virtual ICollection<Item> Items { get; set; } = new List<Item>();
}

/// <summary>
/// Item-Supplier relationship (preferred suppliers)
/// </summary>
public class ItemSupplier : BaseEntity
{
    public Guid ItemId { get; set; }
    public Guid SupplierId { get; set; }
    public bool IsPrimary { get; set; } = false;
    public string? SupplierItemCode { get; set; }
    public decimal? Price { get; set; }
    public string? Currency { get; set; } = "THB";
    public decimal? MinOrderQuantity { get; set; }
    public int? LeadTimeDays { get; set; }
    
    // Navigation
    public virtual Item Item { get; set; } = null!;
    public virtual Purchase.Supplier Supplier { get; set; } = null!;
}

/// <summary>
/// Warehouse
/// </summary>
public class Warehouse : BaseCompanyEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Address { get; set; }
    public string? ContactPerson { get; set; }
    public string? Phone { get; set; }
    public bool IsDefault { get; set; } = false;
    public bool IsActive { get; set; } = true;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ICollection<Location> Locations { get; set; } = new List<Location>();
    public virtual ICollection<StockBalance> StockBalances { get; set; } = new List<StockBalance>();
}

/// <summary>
/// Location/Bin within warehouse
/// </summary>
public class Location : BaseCompanyEntity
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
    public bool IsActive { get; set; } = true;
    public bool IsQCLocation { get; set; } = false;
    public bool IsScrapLocation { get; set; } = false;
    
    // Navigation
    public virtual Warehouse Warehouse { get; set; } = null!;
    public virtual ICollection<StockBalance> StockBalances { get; set; } = new List<StockBalance>();
}

/// <summary>
/// Stock balance per item/warehouse/location/lot
/// </summary>
public class StockBalance : BaseCompanyEntity
{
    public Guid ItemId { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public string? LotNumber { get; set; }
    public string? SerialNumber { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public decimal Quantity { get; set; }
    public decimal ReservedQuantity { get; set; }
    public decimal AvailableQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal? UnitCost { get; set; }
    public decimal? TotalCost { get; set; }
    
    // Navigation
    public virtual Item Item { get; set; } = null!;
    public virtual Warehouse Warehouse { get; set; } = null!;
    public virtual Location? Location { get; set; }
}

/// <summary>
/// Stock transaction record (Stock Card)
/// </summary>
public class StockTransaction : BaseCompanyEntity
{
    public string TransactionNumber { get; set; } = string.Empty;
    public DateTime TransactionDate { get; set; }
    public StockTransactionType Type { get; set; }
    public Guid ItemId { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? FromLocationId { get; set; }
    public Guid? ToLocationId { get; set; }
    public string? LotNumber { get; set; }
    public string? SerialNumber { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal? UnitCost { get; set; }
    public decimal? TotalCost { get; set; }
    public decimal BalanceBefore { get; set; }
    public decimal BalanceAfter { get; set; }
    public string? ReferenceType { get; set; } // PO, SO, MO, etc.
    public string? ReferenceNumber { get; set; }
    public Guid? ReferenceId { get; set; }
    public StockAdjustmentReason? AdjustmentReason { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Item Item { get; set; } = null!;
    public virtual Warehouse Warehouse { get; set; } = null!;
    public virtual Location? FromLocation { get; set; }
    public virtual Location? ToLocation { get; set; }
}

/// <summary>
/// Stock transfer between warehouses
/// </summary>
public class StockTransfer : BaseCompanyEntity
{
    public string TransferNumber { get; set; } = string.Empty;
    public DateTime TransferDate { get; set; }
    public Guid FromWarehouseId { get; set; }
    public Guid ToWarehouseId { get; set; }
    public string Status { get; set; } = "Draft";
    public string? Notes { get; set; }
    public Guid? TransferredBy { get; set; }
    public DateTime? TransferredAt { get; set; }
    public Guid? ReceivedBy { get; set; }
    public DateTime? ReceivedAt { get; set; }
    
    // Navigation
    public virtual Warehouse FromWarehouse { get; set; } = null!;
    public virtual Warehouse ToWarehouse { get; set; } = null!;
    public virtual ICollection<StockTransferLine> Lines { get; set; } = new List<StockTransferLine>();
}

/// <summary>
/// Stock transfer line items
/// </summary>
public class StockTransferLine : BaseEntity
{
    public Guid StockTransferId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public decimal TransferQuantity { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public Guid? FromLocationId { get; set; }
    public Guid? ToLocationId { get; set; }
    
    // Navigation
    public virtual StockTransfer StockTransfer { get; set; } = null!;
    public virtual Item Item { get; set; } = null!;
    public virtual Location? FromLocation { get; set; }
    public virtual Location? ToLocation { get; set; }
}

/// <summary>
/// Stock count (Physical inventory)
/// </summary>
public class StockCount : BaseCompanyEntity
{
    public string CountNumber { get; set; } = string.Empty;
    public DateTime CountDate { get; set; }
    public Guid WarehouseId { get; set; }
    public string Status { get; set; } = "Draft";
    public string? Notes { get; set; }
    public Guid? CountedBy { get; set; }
    public Guid? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    
    // Navigation
    public virtual Warehouse Warehouse { get; set; } = null!;
    public virtual ICollection<StockCountLine> Lines { get; set; } = new List<StockCountLine>();
}

/// <summary>
/// Stock count line items
/// </summary>
public class StockCountLine : BaseEntity
{
    public Guid StockCountId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public Guid? LocationId { get; set; }
    public string? LotNumber { get; set; }
    public decimal SystemQuantity { get; set; }
    public decimal CountedQuantity { get; set; }
    public decimal Variance { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public bool IsAdjusted { get; set; } = false;
    public string? AdjustmentReason { get; set; }
    
    // Navigation
    public virtual StockCount StockCount { get; set; } = null!;
    public virtual Item Item { get; set; } = null!;
    public virtual Location? Location { get; set; }
}
