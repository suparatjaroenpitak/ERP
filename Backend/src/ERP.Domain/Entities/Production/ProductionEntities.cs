using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.Production;

/// <summary>
/// Bill of Materials (BOM)
/// </summary>
public class BillOfMaterial : BaseCompanyEntity
{
    public string BOMCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid FinishedGoodsId { get; set; }
    public decimal OutputQuantity { get; set; } = 1;
    public string OutputUnitOfMeasure { get; set; } = string.Empty;
    public int Version { get; set; } = 1;
    public bool IsActive { get; set; } = true;
    public DateTime? EffectiveFrom { get; set; }
    public DateTime? EffectiveTo { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Inventory.Item FinishedGoods { get; set; } = null!;
    public virtual ICollection<BOMLine> Lines { get; set; } = new List<BOMLine>();
    public virtual ICollection<Routing> Routings { get; set; } = new List<Routing>();
}

/// <summary>
/// BOM line items (Materials)
/// </summary>
public class BOMLine : BaseEntity
{
    public Guid BOMId { get; set; }
    public int LineNumber { get; set; }
    public Guid MaterialId { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal ScrapPercent { get; set; } = 0;
    public bool IsCritical { get; set; } = false;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual BillOfMaterial BOM { get; set; } = null!;
    public virtual Inventory.Item Material { get; set; } = null!;
}

/// <summary>
/// Work Center
/// </summary>
public class WorkCenter : BaseCompanyEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public WorkCenterType Type { get; set; } = WorkCenterType.Machine;
    public string? Department { get; set; }
    public int Capacity { get; set; } = 1;
    public decimal HourlyRate { get; set; } = 0;
    public decimal SetupTime { get; set; } = 0; // Minutes
    public decimal EfficiencyPercent { get; set; } = 100;
    public bool IsActive { get; set; } = true;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ICollection<RoutingOperation> RoutingOperations { get; set; } = new List<RoutingOperation>();
}

/// <summary>
/// Routing (Production process steps)
/// </summary>
public class Routing : BaseCompanyEntity
{
    public string RoutingCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid BOMId { get; set; }
    public int Version { get; set; } = 1;
    public bool IsActive { get; set; } = true;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual BillOfMaterial BOM { get; set; } = null!;
    public virtual ICollection<RoutingOperation> Operations { get; set; } = new List<RoutingOperation>();
}

/// <summary>
/// Routing operation steps
/// </summary>
public class RoutingOperation : BaseEntity
{
    public Guid RoutingId { get; set; }
    public int OperationNumber { get; set; }
    public string OperationName { get; set; } = string.Empty;
    public Guid WorkCenterId { get; set; }
    public decimal SetupTime { get; set; } = 0; // Minutes
    public decimal RunTime { get; set; } = 0; // Minutes per unit
    public decimal WaitTime { get; set; } = 0; // Minutes
    public decimal MoveTime { get; set; } = 0; // Minutes
    public int? NextOperationNumber { get; set; }
    public string? Instructions { get; set; }
    public bool IsQCRequired { get; set; } = false;
    
    // Navigation
    public virtual Routing Routing { get; set; } = null!;
    public virtual WorkCenter WorkCenter { get; set; } = null!;
}

/// <summary>
/// Production Order (Manufacturing Order)
/// </summary>
public class ProductionOrder : BaseCompanyEntity
{
    public string OrderNumber { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public DateTime PlannedStartDate { get; set; }
    public DateTime PlannedEndDate { get; set; }
    public DateTime? ActualStartDate { get; set; }
    public DateTime? ActualEndDate { get; set; }
    public Guid BOMId { get; set; }
    public Guid ItemId { get; set; }
    public decimal PlannedQuantity { get; set; }
    public decimal CompletedQuantity { get; set; }
    public decimal ScrapQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public ProductionOrderStatus Status { get; set; } = ProductionOrderStatus.Draft;
    public ProductionOrderPriority Priority { get; set; } = ProductionOrderPriority.Normal;
    public Guid? SalesOrderId { get; set; }
    public Guid? SalesOrderLineId { get; set; }
    public Guid? WarehouseId { get; set; }
    public decimal EstimatedCost { get; set; }
    public decimal ActualCost { get; set; }
    public string? Notes { get; set; }
    public Guid? ReleasedBy { get; set; }
    public DateTime? ReleasedAt { get; set; }
    
    // Navigation
    public virtual BillOfMaterial BOM { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
    public virtual Sales.SalesOrder? SalesOrder { get; set; }
    public virtual Inventory.Warehouse? Warehouse { get; set; }
    public virtual ICollection<ProductionOrderMaterial> Materials { get; set; } = new List<ProductionOrderMaterial>();
    public virtual ICollection<ProductionOrderOperation> Operations { get; set; } = new List<ProductionOrderOperation>();
    public virtual ICollection<ProductionResult> Results { get; set; } = new List<ProductionResult>();
}

/// <summary>
/// Production order materials (to be consumed)
/// </summary>
public class ProductionOrderMaterial : BaseEntity
{
    public Guid ProductionOrderId { get; set; }
    public int LineNumber { get; set; }
    public Guid MaterialId { get; set; }
    public decimal RequiredQuantity { get; set; }
    public decimal IssuedQuantity { get; set; }
    public decimal ConsumedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public Guid? WarehouseId { get; set; }
    public bool IsBackflushed { get; set; } = false;
    
    // Navigation
    public virtual ProductionOrder ProductionOrder { get; set; } = null!;
    public virtual Inventory.Item Material { get; set; } = null!;
    public virtual Inventory.Warehouse? Warehouse { get; set; }
}

/// <summary>
/// Production order operations (work to be done)
/// </summary>
public class ProductionOrderOperation : BaseEntity
{
    public Guid ProductionOrderId { get; set; }
    public int OperationNumber { get; set; }
    public string OperationName { get; set; } = string.Empty;
    public Guid WorkCenterId { get; set; }
    public RoutingOperationStatus Status { get; set; } = RoutingOperationStatus.Pending;
    public decimal PlannedSetupTime { get; set; }
    public decimal PlannedRunTime { get; set; }
    public decimal ActualSetupTime { get; set; }
    public decimal ActualRunTime { get; set; }
    public DateTime? PlannedStartDate { get; set; }
    public DateTime? PlannedEndDate { get; set; }
    public DateTime? ActualStartDate { get; set; }
    public DateTime? ActualEndDate { get; set; }
    public decimal CompletedQuantity { get; set; }
    public decimal ScrapQuantity { get; set; }
    public Guid? OperatorId { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ProductionOrder ProductionOrder { get; set; } = null!;
    public virtual WorkCenter WorkCenter { get; set; } = null!;
}

/// <summary>
/// Production result (Output record)
/// </summary>
public class ProductionResult : BaseEntity
{
    public Guid ProductionOrderId { get; set; }
    public Guid? OperationId { get; set; }
    public DateTime ResultDate { get; set; }
    public Guid ItemId { get; set; }
    public decimal GoodQuantity { get; set; }
    public decimal ScrapQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public Guid? WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public decimal LaborHours { get; set; }
    public decimal MachineHours { get; set; }
    public decimal MaterialCost { get; set; }
    public decimal LaborCost { get; set; }
    public decimal OverheadCost { get; set; }
    public decimal TotalCost { get; set; }
    public Guid? RecordedBy { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ProductionOrder ProductionOrder { get; set; } = null!;
    public virtual ProductionOrderOperation? Operation { get; set; }
    public virtual Inventory.Item Item { get; set; } = null!;
}

/// <summary>
/// Material Requirement Planning (MRP) - Simple version
/// </summary>
public class MaterialRequirement : BaseCompanyEntity
{
    public string MRPRunNumber { get; set; } = string.Empty;
    public DateTime RunDate { get; set; }
    public Guid ItemId { get; set; }
    public decimal RequiredQuantity { get; set; }
    public decimal OnHandQuantity { get; set; }
    public decimal OnOrderQuantity { get; set; }
    public decimal AllocatedQuantity { get; set; }
    public decimal ShortageQuantity { get; set; }
    public DateTime RequiredDate { get; set; }
    public string? Source { get; set; } // SO, MO, Forecast
    public string? SourceReference { get; set; }
    public string? RecommendedAction { get; set; } // Create PO, Create MO
    
    // Navigation
    public virtual Inventory.Item Item { get; set; } = null!;
}
