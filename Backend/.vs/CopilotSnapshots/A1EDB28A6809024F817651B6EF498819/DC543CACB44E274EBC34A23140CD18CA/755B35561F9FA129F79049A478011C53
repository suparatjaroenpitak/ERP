using ERP.Application.DTOs.Production;
using ERP.Application.DTOs.Common;

namespace ERP.Application.Interfaces;

public interface IProductionService
{
    // Bill of Materials
    Task<ApiResponse<BOMDto>> GetBOMByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<BOMListDto>>> GetBOMsAsync(BOMFilterDto filter);
    Task<ApiResponse<BOMDto>> CreateBOMAsync(CreateBOMRequest dto);
    Task<ApiResponse<BOMDto>> UpdateBOMAsync(Guid id, CreateBOMRequest dto);
    Task<ApiResponse<bool>> DeleteBOMAsync(Guid id);
    Task<ApiResponse<BOMDto>> CopyBOMAsync(Guid id, string newCode);
    
    // Work Centers
    Task<ApiResponse<WorkCenterDto>> GetWorkCenterByIdAsync(Guid id);
    Task<ApiResponse<List<WorkCenterDto>>> GetWorkCentersAsync();
    Task<ApiResponse<WorkCenterDto>> CreateWorkCenterAsync(CreateWorkCenterRequest dto);
    Task<ApiResponse<WorkCenterDto>> UpdateWorkCenterAsync(Guid id, CreateWorkCenterRequest dto);
    Task<ApiResponse<bool>> DeleteWorkCenterAsync(Guid id);
    
    // Routings
    Task<ApiResponse<RoutingDto>> GetRoutingByIdAsync(Guid id);
    Task<ApiResponse<List<RoutingDto>>> GetRoutingsByItemAsync(Guid itemId);
    Task<ApiResponse<RoutingDto>> CreateRoutingAsync(CreateRoutingRequest dto);
    Task<ApiResponse<RoutingDto>> UpdateRoutingAsync(Guid id, CreateRoutingRequest dto);
    Task<ApiResponse<bool>> DeleteRoutingAsync(Guid id);
    
    // Production Orders
    Task<ApiResponse<ProductionOrderDto>> GetProductionOrderByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<ProductionOrderListDto>>> GetProductionOrdersAsync(ProductionOrderFilterDto filter);
    Task<ApiResponse<ProductionOrderDto>> CreateProductionOrderAsync(CreateProductionOrderRequest dto);
    Task<ApiResponse<ProductionOrderDto>> UpdateProductionOrderAsync(Guid id, UpdateProductionOrderRequest dto);
    Task<ApiResponse<bool>> DeleteProductionOrderAsync(Guid id);
    
    // Production Order Operations
    Task<ApiResponse<bool>> ReleaseProductionOrderAsync(Guid id);
    Task<ApiResponse<bool>> StartProductionAsync(Guid id);
    Task<ApiResponse<bool>> CompleteProductionAsync(Guid id, CompleteProductionDto dto);
    Task<ApiResponse<bool>> CancelProductionOrderAsync(Guid id, string reason);
    
    // Material Issue & Receipt
    Task<ApiResponse<MaterialIssueDto>> IssueMaterialsAsync(Guid productionOrderId, IssueMaterialsDto dto);
    Task<ApiResponse<ProductionReceiptDto>> ReceiveFinishedGoodsAsync(Guid productionOrderId, ReceiveFinishedGoodsDto dto);
    
    // Production Reporting
    Task<ApiResponse<ProductionProgressDto>> GetProductionProgressAsync(Guid productionOrderId);
    Task<ApiResponse<List<ProductionOrderListDto>>> GetProductionScheduleAsync(DateTime fromDate, DateTime toDate);
    Task<ApiResponse<WorkCenterLoadDto>> GetWorkCenterLoadAsync(Guid workCenterId, DateTime fromDate, DateTime toDate);
}

// Additional DTOs for Production
public class BOMFilterDto
{
    public string? SearchTerm { get; set; }
    public Guid? ItemId { get; set; }
    public bool? IsActive { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class BOMListDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string Unit { get; set; } = string.Empty;
    public int ComponentCount { get; set; }
    public bool IsActive { get; set; }
}

public class WorkCenterDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public decimal HourlyRate { get; set; }
    public decimal Capacity { get; set; }
    public string CapacityUnit { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

public class CreateWorkCenterDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public decimal HourlyRate { get; set; }
    public decimal Capacity { get; set; }
    public string CapacityUnit { get; set; } = "Hours";
}

public class UpdateWorkCenterDto : CreateWorkCenterDto
{
    public bool IsActive { get; set; } = true;
}

public class RoutingDto
{
    public Guid Id { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public List<RoutingOperationDto> Operations { get; set; } = new();
}

public class RoutingOperationDto
{
    public Guid Id { get; set; }
    public int OperationNo { get; set; }
    public string OperationName { get; set; } = string.Empty;
    public Guid WorkCenterId { get; set; }
    public string WorkCenterName { get; set; } = string.Empty;
    public decimal SetupTime { get; set; }
    public decimal RunTime { get; set; }
    public string TimeUnit { get; set; } = string.Empty;
}

public class CreateRoutingDto
{
    public Guid ItemId { get; set; }
    public List<CreateRoutingOperationDto> Operations { get; set; } = new();
}

public class CreateRoutingOperationDto
{
    public int OperationNo { get; set; }
    public string OperationName { get; set; } = string.Empty;
    public Guid WorkCenterId { get; set; }
    public decimal SetupTime { get; set; }
    public decimal RunTime { get; set; }
    public string TimeUnit { get; set; } = "Minutes";
}

public class UpdateRoutingDto : CreateRoutingDto
{
}

public class ProductionOrderFilterDto
{
    public string? SearchTerm { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class ProductionOrderListDto
{
    public Guid Id { get; set; }
    public string OrderNo { get; set; } = string.Empty;
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal PlannedQty { get; set; }
    public decimal CompletedQty { get; set; }
    public string Unit { get; set; } = string.Empty;
    public DateTime? PlannedStartDate { get; set; }
    public DateTime? PlannedEndDate { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class CompleteProductionDto
{
    public decimal CompletedQuantity { get; set; }
    public decimal ScrapQuantity { get; set; }
    public string? Notes { get; set; }
}

public class IssueMaterialsDto
{
    public List<MaterialIssueLineDto> Materials { get; set; } = new();
}

public class MaterialIssueLineDto
{
    public Guid ItemId { get; set; }
    public Guid WarehouseId { get; set; }
    public decimal Quantity { get; set; }
    public string? LotNumber { get; set; }
}

public class MaterialIssueDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime IssueDate { get; set; }
    public Guid ProductionOrderId { get; set; }
    public string ProductionOrderNo { get; set; } = string.Empty;
    public List<MaterialIssueLineDto> Lines { get; set; } = new();
}

public class ReceiveFinishedGoodsDto
{
    public decimal Quantity { get; set; }
    public Guid WarehouseId { get; set; }
    public Guid? LocationId { get; set; }
    public string? LotNumber { get; set; }
    public string? Notes { get; set; }
}

public class ProductionReceiptDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime ReceiptDate { get; set; }
    public Guid ProductionOrderId { get; set; }
    public string ProductionOrderNo { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string WarehouseName { get; set; } = string.Empty;
}

public class ProductionProgressDto
{
    public Guid ProductionOrderId { get; set; }
    public string OrderNo { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal PlannedQty { get; set; }
    public decimal CompletedQty { get; set; }
    public decimal ScrapQty { get; set; }
    public decimal ProgressPercentage { get; set; }
    public List<OperationProgressDto> OperationProgress { get; set; } = new();
}

public class OperationProgressDto
{
    public int OperationNo { get; set; }
    public string OperationName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public decimal CompletedQty { get; set; }
}

public class WorkCenterLoadDto
{
    public Guid WorkCenterId { get; set; }
    public string WorkCenterName { get; set; } = string.Empty;
    public decimal TotalCapacity { get; set; }
    public decimal LoadedCapacity { get; set; }
    public decimal UtilizationPercentage { get; set; }
    public List<WorkCenterScheduleDto> Schedule { get; set; } = new();
}

public class WorkCenterScheduleDto
{
    public DateTime Date { get; set; }
    public string ProductionOrderNo { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal PlannedHours { get; set; }
}
