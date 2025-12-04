using ERP.Domain.Enums;

namespace ERP.Application.DTOs.Production;

#region BOM DTOs

public class BOMDto
{
    public Guid Id { get; set; }
    public string BOMCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid FinishedGoodsId { get; set; }
    public string FinishedGoodsCode { get; set; } = string.Empty;
    public string FinishedGoodsName { get; set; } = string.Empty;
    public decimal OutputQuantity { get; set; }
    public string OutputUnitOfMeasure { get; set; } = string.Empty;
    public int Version { get; set; }
    public bool IsActive { get; set; }
    public List<BOMLineDto> Lines { get; set; } = new();
}

public class BOMLineDto
{
    public Guid Id { get; set; }
    public int LineNumber { get; set; }
    public Guid MaterialId { get; set; }
    public string MaterialCode { get; set; } = string.Empty;
    public string MaterialName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal ScrapPercent { get; set; }
    public bool IsCritical { get; set; }
}

public class CreateBOMRequest
{
    public string BOMCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid FinishedGoodsId { get; set; }
    public decimal OutputQuantity { get; set; } = 1;
    public string OutputUnitOfMeasure { get; set; } = "PCS";
    public DateTime? EffectiveFrom { get; set; }
    public DateTime? EffectiveTo { get; set; }
    public string? Notes { get; set; }
    public List<CreateBOMLineRequest> Lines { get; set; } = new();
}

public class CreateBOMLineRequest
{
    public Guid MaterialId { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal ScrapPercent { get; set; } = 0;
    public bool IsCritical { get; set; } = false;
    public string? Notes { get; set; }
}

#endregion

#region Work Center DTOs

public class WorkCenterDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public WorkCenterType Type { get; set; }
    public string TypeName { get; set; } = string.Empty;
    public string? Department { get; set; }
    public int Capacity { get; set; }
    public decimal HourlyRate { get; set; }
    public decimal SetupTime { get; set; }
    public decimal EfficiencyPercent { get; set; }
    public bool IsActive { get; set; }
}

public class CreateWorkCenterRequest
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public WorkCenterType Type { get; set; } = WorkCenterType.Machine;
    public string? Department { get; set; }
    public int Capacity { get; set; } = 1;
    public decimal HourlyRate { get; set; } = 0;
    public decimal SetupTime { get; set; } = 0;
    public decimal EfficiencyPercent { get; set; } = 100;
    public string? Notes { get; set; }
}

#endregion

#region Production Order DTOs

public class ProductionOrderDto
{
    public Guid Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public DateTime PlannedStartDate { get; set; }
    public DateTime PlannedEndDate { get; set; }
    public DateTime? ActualStartDate { get; set; }
    public DateTime? ActualEndDate { get; set; }
    public Guid BOMId { get; set; }
    public string BOMCode { get; set; } = string.Empty;
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal PlannedQuantity { get; set; }
    public decimal CompletedQuantity { get; set; }
    public decimal ScrapQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public ProductionOrderStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public ProductionOrderPriority Priority { get; set; }
    public string PriorityName { get; set; } = string.Empty;
    public decimal ProgressPercent => PlannedQuantity > 0 ? (CompletedQuantity / PlannedQuantity) * 100 : 0;
    public decimal EstimatedCost { get; set; }
    public decimal ActualCost { get; set; }
    public List<ProductionOrderMaterialDto> Materials { get; set; } = new();
    public List<ProductionOrderOperationDto> Operations { get; set; } = new();
}

public class ProductionOrderMaterialDto
{
    public Guid Id { get; set; }
    public int LineNumber { get; set; }
    public Guid MaterialId { get; set; }
    public string MaterialCode { get; set; } = string.Empty;
    public string MaterialName { get; set; } = string.Empty;
    public decimal RequiredQuantity { get; set; }
    public decimal IssuedQuantity { get; set; }
    public decimal ConsumedQuantity { get; set; }
    public decimal RemainingQuantity => RequiredQuantity - IssuedQuantity;
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal AvailableStock { get; set; }
    public bool HasSufficientStock => AvailableStock >= RemainingQuantity;
}

public class ProductionOrderOperationDto
{
    public Guid Id { get; set; }
    public int OperationNumber { get; set; }
    public string OperationName { get; set; } = string.Empty;
    public Guid WorkCenterId { get; set; }
    public string WorkCenterName { get; set; } = string.Empty;
    public RoutingOperationStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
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
}

public class CreateProductionOrderRequest
{
    public DateTime OrderDate { get; set; } = DateTime.Today;
    public DateTime PlannedStartDate { get; set; }
    public DateTime PlannedEndDate { get; set; }
    public Guid BOMId { get; set; }
    public Guid ItemId { get; set; }
    public decimal PlannedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = "PCS";
    public ProductionOrderPriority Priority { get; set; } = ProductionOrderPriority.Normal;
    public Guid? SalesOrderId { get; set; }
    public Guid? SalesOrderLineId { get; set; }
    public Guid? WarehouseId { get; set; }
    public string? Notes { get; set; }
}

public class UpdateProductionOrderRequest : CreateProductionOrderRequest
{
    public Guid Id { get; set; }
}

public class ProductionOrderStatusRequest
{
    public Guid Id { get; set; }
    public ProductionOrderStatus Status { get; set; }
    public string? Notes { get; set; }
}

public class MaterialIssueRequest
{
    public Guid ProductionOrderId { get; set; }
    public List<MaterialIssueLineRequest> Lines { get; set; } = new();
}

public class MaterialIssueLineRequest
{
    public Guid ProductionOrderMaterialId { get; set; }
    public Guid MaterialId { get; set; }
    public decimal Quantity { get; set; }
    public string? LotNumber { get; set; }
    public Guid? WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
}

public class ProductionResultRequest
{
    public Guid ProductionOrderId { get; set; }
    public Guid? OperationId { get; set; }
    public DateTime ResultDate { get; set; } = DateTime.Today;
    public decimal GoodQuantity { get; set; }
    public decimal ScrapQuantity { get; set; }
    public string? LotNumber { get; set; }
    public Guid? WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public decimal LaborHours { get; set; }
    public decimal MachineHours { get; set; }
    public string? Notes { get; set; }
}

#endregion

#region Routing DTOs

public class RoutingDto
{
    public Guid Id { get; set; }
    public string RoutingCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid BOMId { get; set; }
    public string BOMCode { get; set; } = string.Empty;
    public int Version { get; set; }
    public bool IsActive { get; set; }
    public List<RoutingOperationDto> Operations { get; set; } = new();
}

public class RoutingOperationDto
{
    public Guid Id { get; set; }
    public int OperationNumber { get; set; }
    public string OperationName { get; set; } = string.Empty;
    public Guid WorkCenterId { get; set; }
    public string WorkCenterName { get; set; } = string.Empty;
    public decimal SetupTime { get; set; }
    public decimal RunTime { get; set; }
    public decimal WaitTime { get; set; }
    public decimal MoveTime { get; set; }
    public decimal TotalTime => SetupTime + RunTime + WaitTime + MoveTime;
    public int? NextOperationNumber { get; set; }
    public string? Instructions { get; set; }
    public bool IsQCRequired { get; set; }
}

public class CreateRoutingRequest
{
    public string RoutingCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid BOMId { get; set; }
    public string? Notes { get; set; }
    public List<CreateRoutingOperationRequest> Operations { get; set; } = new();
}

public class CreateRoutingOperationRequest
{
    public int OperationNumber { get; set; }
    public string OperationName { get; set; } = string.Empty;
    public Guid WorkCenterId { get; set; }
    public decimal SetupTime { get; set; } = 0;
    public decimal RunTime { get; set; } = 0;
    public decimal WaitTime { get; set; } = 0;
    public decimal MoveTime { get; set; } = 0;
    public int? NextOperationNumber { get; set; }
    public string? Instructions { get; set; }
    public bool IsQCRequired { get; set; } = false;
}

#endregion
