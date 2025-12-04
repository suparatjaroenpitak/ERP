using ERP.Application.DTOs.Common;

namespace ERP.Application.Interfaces;

public interface IMaintenanceService
{
    // Equipment
    Task<ApiResponse<EquipmentDto>> GetEquipmentByIdAsync(Guid tenantId, Guid id);
    Task<ApiResponse<PagedResult<EquipmentListDto>>> GetEquipmentsAsync(Guid tenantId, EquipmentFilterDto filter);
    Task<ApiResponse<EquipmentDto>> CreateEquipmentAsync(Guid tenantId, Guid userId, CreateEquipmentDto dto);
    Task<ApiResponse<EquipmentDto>> UpdateEquipmentAsync(Guid tenantId, Guid userId, Guid id, UpdateEquipmentDto dto);
    Task<ApiResponse<bool>> DeleteEquipmentAsync(Guid tenantId, Guid id);
    
    // Maintenance Requests
    Task<ApiResponse<MaintenanceRequestDto>> GetMaintenanceRequestByIdAsync(Guid tenantId, Guid id);
    Task<ApiResponse<PagedResult<MaintenanceRequestListDto>>> GetMaintenanceRequestsAsync(Guid tenantId, MaintenanceRequestFilterDto filter);
    Task<ApiResponse<MaintenanceRequestDto>> CreateMaintenanceRequestAsync(Guid tenantId, Guid userId, CreateMaintenanceRequestDto dto);
    Task<ApiResponse<MaintenanceRequestDto>> UpdateMaintenanceRequestAsync(Guid tenantId, Guid userId, Guid id, UpdateMaintenanceRequestDto dto);
    Task<ApiResponse<bool>> DeleteMaintenanceRequestAsync(Guid tenantId, Guid id);
    Task<ApiResponse<MaintenanceRequestDto>> AssignRequestAsync(Guid tenantId, Guid userId, Guid id, Guid assigneeId);
    Task<ApiResponse<MaintenanceRequestDto>> CompleteRequestAsync(Guid tenantId, Guid userId, Guid id, CompleteMaintenanceRequestDto dto);
    
    // Work Orders
    Task<ApiResponse<WorkOrderDto>> GetWorkOrderByIdAsync(Guid tenantId, Guid id);
    Task<ApiResponse<PagedResult<WorkOrderListDto>>> GetWorkOrdersAsync(Guid tenantId, WorkOrderFilterDto filter);
    Task<ApiResponse<WorkOrderDto>> CreateWorkOrderAsync(Guid tenantId, Guid userId, CreateWorkOrderDto dto);
    Task<ApiResponse<WorkOrderDto>> CreateWorkOrderFromRequestAsync(Guid tenantId, Guid userId, Guid requestId);
    Task<ApiResponse<WorkOrderDto>> UpdateWorkOrderAsync(Guid tenantId, Guid userId, Guid id, UpdateWorkOrderDto dto);
    Task<ApiResponse<bool>> DeleteWorkOrderAsync(Guid tenantId, Guid id);
    Task<ApiResponse<WorkOrderDto>> StartWorkOrderAsync(Guid tenantId, Guid userId, Guid id);
    Task<ApiResponse<WorkOrderDto>> CompleteWorkOrderAsync(Guid tenantId, Guid userId, Guid id, CompleteWorkOrderDto dto);
    
    // Preventive Maintenance Schedules
    Task<ApiResponse<List<PMScheduleDto>>> GetPMSchedulesAsync(Guid tenantId, Guid? equipmentId);
    Task<ApiResponse<PMScheduleDto>> CreatePMScheduleAsync(Guid tenantId, Guid userId, CreatePMScheduleDto dto);
    Task<ApiResponse<PMScheduleDto>> UpdatePMScheduleAsync(Guid tenantId, Guid userId, Guid id, UpdatePMScheduleDto dto);
    Task<ApiResponse<bool>> DeletePMScheduleAsync(Guid tenantId, Guid id);
    Task<ApiResponse<List<PMScheduleDto>>> GetDuePMSchedulesAsync(Guid tenantId);
    
    // Dashboard
    Task<ApiResponse<MaintenanceDashboardDto>> GetDashboardAsync(Guid tenantId);
}

// Equipment DTOs
public class EquipmentDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public string? Category { get; set; }
    public string? Location { get; set; }
    public string? Manufacturer { get; set; }
    public string? Model { get; set; }
    public string? SerialNumber { get; set; }
    public DateTime? PurchaseDate { get; set; }
    public decimal? PurchasePrice { get; set; }
    public DateTime? WarrantyExpiry { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? LastMaintenanceDate { get; set; }
    public string? NextMaintenanceDate { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class EquipmentListDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Category { get; set; }
    public string? Location { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? NextMaintenanceDate { get; set; }
    public bool IsActive { get; set; }
}

public class EquipmentFilterDto
{
    public string? SearchTerm { get; set; }
    public string? Category { get; set; }
    public string? Status { get; set; }
    public string? Location { get; set; }
    public bool? IsActive { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateEquipmentDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public string? Category { get; set; }
    public string? Location { get; set; }
    public string? Manufacturer { get; set; }
    public string? Model { get; set; }
    public string? SerialNumber { get; set; }
    public DateTime? PurchaseDate { get; set; }
    public decimal? PurchasePrice { get; set; }
    public DateTime? WarrantyExpiry { get; set; }
}

public class UpdateEquipmentDto : CreateEquipmentDto
{
    public string Status { get; set; } = "operational";
    public bool IsActive { get; set; } = true;
}

// Maintenance Request DTOs
public class MaintenanceRequestDto
{
    public Guid Id { get; set; }
    public string RequestNumber { get; set; } = string.Empty;
    public Guid EquipmentId { get; set; }
    public string EquipmentCode { get; set; } = string.Empty;
    public string EquipmentName { get; set; } = string.Empty;
    public string RequestType { get; set; } = string.Empty;
    public string Priority { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public Guid? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }
    public string RequestedByName { get; set; } = string.Empty;
    public DateTime RequestedAt { get; set; }
    public DateTime? ScheduledDate { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? Resolution { get; set; }
    public decimal? ActualCost { get; set; }
    public decimal? LaborHours { get; set; }
}

public class MaintenanceRequestListDto
{
    public Guid Id { get; set; }
    public string RequestNumber { get; set; } = string.Empty;
    public string EquipmentName { get; set; } = string.Empty;
    public string RequestType { get; set; } = string.Empty;
    public string Priority { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? AssignedToName { get; set; }
    public DateTime RequestedAt { get; set; }
}

public class MaintenanceRequestFilterDto
{
    public string? SearchTerm { get; set; }
    public Guid? EquipmentId { get; set; }
    public string? RequestType { get; set; }
    public string? Priority { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateMaintenanceRequestDto
{
    public Guid EquipmentId { get; set; }
    public string RequestType { get; set; } = "corrective";
    public string Priority { get; set; } = "medium";
    public string Description { get; set; } = string.Empty;
    public DateTime? ScheduledDate { get; set; }
}

public class UpdateMaintenanceRequestDto : CreateMaintenanceRequestDto
{
    public Guid? AssignedToId { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class CompleteMaintenanceRequestDto
{
    public string Resolution { get; set; } = string.Empty;
    public decimal? ActualCost { get; set; }
    public decimal? LaborHours { get; set; }
}

// Work Order DTOs
public class WorkOrderDto
{
    public Guid Id { get; set; }
    public string WorkOrderNumber { get; set; } = string.Empty;
    public Guid EquipmentId { get; set; }
    public string EquipmentCode { get; set; } = string.Empty;
    public string EquipmentName { get; set; } = string.Empty;
    public Guid? MaintenanceRequestId { get; set; }
    public string? MaintenanceRequestNo { get; set; }
    public string WorkOrderType { get; set; } = string.Empty;
    public string Priority { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public Guid? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }
    public DateTime? ScheduledStartDate { get; set; }
    public DateTime? ScheduledEndDate { get; set; }
    public DateTime? ActualStartDate { get; set; }
    public DateTime? ActualEndDate { get; set; }
    public decimal EstimatedHours { get; set; }
    public decimal? ActualHours { get; set; }
    public decimal EstimatedCost { get; set; }
    public decimal? ActualCost { get; set; }
    public string? Notes { get; set; }
    public List<WorkOrderTaskDto> Tasks { get; set; } = new();
    public List<WorkOrderPartDto> Parts { get; set; } = new();
    public DateTime CreatedAt { get; set; }
}

public class WorkOrderTaskDto
{
    public Guid Id { get; set; }
    public int Sequence { get; set; }
    public string Description { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? Notes { get; set; }
}

public class WorkOrderPartDto
{
    public Guid Id { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal UnitCost { get; set; }
    public decimal TotalCost { get; set; }
}

public class WorkOrderListDto
{
    public Guid Id { get; set; }
    public string WorkOrderNumber { get; set; } = string.Empty;
    public string EquipmentName { get; set; } = string.Empty;
    public string WorkOrderType { get; set; } = string.Empty;
    public string Priority { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? AssignedToName { get; set; }
    public DateTime? ScheduledStartDate { get; set; }
}

public class WorkOrderFilterDto
{
    public string? SearchTerm { get; set; }
    public Guid? EquipmentId { get; set; }
    public string? WorkOrderType { get; set; }
    public string? Priority { get; set; }
    public string? Status { get; set; }
    public Guid? AssignedToId { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateWorkOrderDto
{
    public Guid EquipmentId { get; set; }
    public Guid? MaintenanceRequestId { get; set; }
    public string WorkOrderType { get; set; } = string.Empty;
    public string Priority { get; set; } = "medium";
    public string Description { get; set; } = string.Empty;
    public Guid? AssignedToId { get; set; }
    public DateTime? ScheduledStartDate { get; set; }
    public DateTime? ScheduledEndDate { get; set; }
    public decimal EstimatedHours { get; set; }
    public decimal EstimatedCost { get; set; }
    public string? Notes { get; set; }
    public List<CreateWorkOrderTaskDto> Tasks { get; set; } = new();
    public List<CreateWorkOrderPartDto> Parts { get; set; } = new();
}

public class CreateWorkOrderTaskDto
{
    public int Sequence { get; set; }
    public string Description { get; set; } = string.Empty;
}

public class CreateWorkOrderPartDto
{
    public Guid ItemId { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitCost { get; set; }
}

public class UpdateWorkOrderDto : CreateWorkOrderDto
{
    public string Status { get; set; } = string.Empty;
}

public class CompleteWorkOrderDto
{
    public decimal ActualHours { get; set; }
    public decimal ActualCost { get; set; }
    public string? Notes { get; set; }
    public List<Guid>? CompletedTaskIds { get; set; }
}

// PM Schedule DTOs
public class PMScheduleDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public Guid EquipmentId { get; set; }
    public string EquipmentCode { get; set; } = string.Empty;
    public string EquipmentName { get; set; } = string.Empty;
    public string FrequencyType { get; set; } = string.Empty;
    public int FrequencyValue { get; set; }
    public DateTime? LastPerformedDate { get; set; }
    public DateTime? NextDueDate { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public List<PMScheduleTaskDto> Tasks { get; set; } = new();
}

public class PMScheduleTaskDto
{
    public Guid Id { get; set; }
    public int Sequence { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal EstimatedMinutes { get; set; }
}

public class CreatePMScheduleDto
{
    public string Name { get; set; } = string.Empty;
    public Guid EquipmentId { get; set; }
    public string FrequencyType { get; set; } = "days";
    public int FrequencyValue { get; set; }
    public DateTime? NextDueDate { get; set; }
    public string? Description { get; set; }
    public List<CreatePMScheduleTaskDto> Tasks { get; set; } = new();
}

public class CreatePMScheduleTaskDto
{
    public int Sequence { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal EstimatedMinutes { get; set; }
}

public class UpdatePMScheduleDto : CreatePMScheduleDto
{
    public bool IsActive { get; set; } = true;
}

// Dashboard DTOs
public class MaintenanceDashboardDto
{
    public int TotalEquipment { get; set; }
    public int OperationalEquipment { get; set; }
    public int UnderMaintenanceEquipment { get; set; }
    public int BreakdownEquipment { get; set; }
    public int OpenRequests { get; set; }
    public int HighPriorityRequests { get; set; }
    public int OpenWorkOrders { get; set; }
    public int OverdueWorkOrders { get; set; }
    public int PMDueThisWeek { get; set; }
    public decimal AvgResponseTimeHours { get; set; }
    public decimal AvgRepairTimeHours { get; set; }
    public decimal MTBF { get; set; }
    public decimal MTTR { get; set; }
    public List<MaintenanceTrendDto> MonthlyTrend { get; set; } = new();
    public List<EquipmentDowntimeDto> TopDowntimeEquipment { get; set; } = new();
}

public class MaintenanceTrendDto
{
    public string Month { get; set; } = string.Empty;
    public int Preventive { get; set; }
    public int Corrective { get; set; }
    public int Breakdown { get; set; }
}

public class EquipmentDowntimeDto
{
    public string EquipmentName { get; set; } = string.Empty;
    public decimal DowntimeHours { get; set; }
    public int IncidentCount { get; set; }
}
