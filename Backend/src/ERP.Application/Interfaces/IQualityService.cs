using ERP.Application.DTOs.Common;

namespace ERP.Application.Interfaces;

public interface IQualityService
{
    // QC Inspections
    Task<ApiResponse<QCInspectionDto>> GetInspectionByIdAsync(Guid tenantId, Guid id);
    Task<ApiResponse<PagedResult<QCInspectionListDto>>> GetInspectionsAsync(Guid tenantId, QCInspectionFilterDto filter);
    Task<ApiResponse<QCInspectionDto>> CreateInspectionAsync(Guid tenantId, Guid userId, CreateQCInspectionDto dto);
    Task<ApiResponse<QCInspectionDto>> UpdateInspectionAsync(Guid tenantId, Guid userId, Guid id, UpdateQCInspectionDto dto);
    Task<ApiResponse<bool>> DeleteInspectionAsync(Guid tenantId, Guid id);
    Task<ApiResponse<QCInspectionDto>> CompleteInspectionAsync(Guid tenantId, Guid userId, Guid id);
    
    // Inspection Templates
    Task<ApiResponse<List<InspectionTemplateDto>>> GetInspectionTemplatesAsync(Guid tenantId);
    Task<ApiResponse<InspectionTemplateDto>> CreateInspectionTemplateAsync(Guid tenantId, CreateInspectionTemplateDto dto);
    Task<ApiResponse<InspectionTemplateDto>> UpdateInspectionTemplateAsync(Guid tenantId, Guid id, UpdateInspectionTemplateDto dto);
    Task<ApiResponse<bool>> DeleteInspectionTemplateAsync(Guid tenantId, Guid id);
    
    // Quality Alerts
    Task<ApiResponse<PagedResult<QualityAlertDto>>> GetQualityAlertsAsync(Guid tenantId, QualityAlertFilterDto filter);
    Task<ApiResponse<QualityAlertDto>> CreateQualityAlertAsync(Guid tenantId, Guid userId, CreateQualityAlertDto dto);
    Task<ApiResponse<bool>> ResolveQualityAlertAsync(Guid tenantId, Guid userId, Guid id, string resolution);
    
    // Dashboard
    Task<ApiResponse<QCDashboardDto>> GetDashboardAsync(Guid tenantId);
}

// QC Inspection DTOs
public class QCInspectionDto
{
    public Guid Id { get; set; }
    public string InspectionNumber { get; set; } = string.Empty;
    public string InspectionType { get; set; } = string.Empty;
    public DateTime InspectionDate { get; set; }
    public Guid? ProductionOrderId { get; set; }
    public string? ProductionOrderNo { get; set; }
    public Guid? GoodsReceiptId { get; set; }
    public string? GoodsReceiptNo { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal SampleSize { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? OverallResult { get; set; }
    public string InspectorName { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public List<QCInspectionItemDto> Items { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class QCInspectionItemDto
{
    public Guid Id { get; set; }
    public string CheckPoint { get; set; } = string.Empty;
    public string Specification { get; set; } = string.Empty;
    public string? MinValue { get; set; }
    public string? MaxValue { get; set; }
    public string? ActualValue { get; set; }
    public string Result { get; set; } = string.Empty;
    public string? DefectType { get; set; }
    public string? Notes { get; set; }
}

public class QCInspectionListDto
{
    public Guid Id { get; set; }
    public string InspectionNumber { get; set; } = string.Empty;
    public string InspectionType { get; set; } = string.Empty;
    public DateTime InspectionDate { get; set; }
    public string ItemName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? OverallResult { get; set; }
    public string InspectorName { get; set; } = string.Empty;
}

public class QCInspectionFilterDto
{
    public string? SearchTerm { get; set; }
    public string? InspectionType { get; set; }
    public string? Status { get; set; }
    public string? Result { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateQCInspectionDto
{
    public string InspectionType { get; set; } = string.Empty;
    public DateTime InspectionDate { get; set; }
    public Guid? ProductionOrderId { get; set; }
    public Guid? GoodsReceiptId { get; set; }
    public Guid ItemId { get; set; }
    public decimal SampleSize { get; set; }
    public Guid? TemplateId { get; set; }
    public string? Notes { get; set; }
    public List<CreateQCInspectionItemDto> Items { get; set; } = new();
}

public class CreateQCInspectionItemDto
{
    public string CheckPoint { get; set; } = string.Empty;
    public string Specification { get; set; } = string.Empty;
    public string? MinValue { get; set; }
    public string? MaxValue { get; set; }
    public string? ActualValue { get; set; }
    public string Result { get; set; } = string.Empty;
    public string? DefectType { get; set; }
    public string? Notes { get; set; }
}

public class UpdateQCInspectionDto : CreateQCInspectionDto
{
}

// Inspection Template DTOs
public class InspectionTemplateDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string InspectionType { get; set; } = string.Empty;
    public Guid? ItemCategoryId { get; set; }
    public string? ItemCategoryName { get; set; }
    public bool IsActive { get; set; }
    public List<InspectionTemplateItemDto> Items { get; set; } = new();
}

public class InspectionTemplateItemDto
{
    public Guid Id { get; set; }
    public int Sequence { get; set; }
    public string CheckPoint { get; set; } = string.Empty;
    public string Specification { get; set; } = string.Empty;
    public string? MinValue { get; set; }
    public string? MaxValue { get; set; }
    public bool IsCritical { get; set; }
}

public class CreateInspectionTemplateDto
{
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string InspectionType { get; set; } = string.Empty;
    public Guid? ItemCategoryId { get; set; }
    public List<CreateInspectionTemplateItemDto> Items { get; set; } = new();
}

public class CreateInspectionTemplateItemDto
{
    public int Sequence { get; set; }
    public string CheckPoint { get; set; } = string.Empty;
    public string Specification { get; set; } = string.Empty;
    public string? MinValue { get; set; }
    public string? MaxValue { get; set; }
    public bool IsCritical { get; set; }
}

public class UpdateInspectionTemplateDto : CreateInspectionTemplateDto
{
    public bool IsActive { get; set; } = true;
}

// Quality Alert DTOs
public class QualityAlertDto
{
    public Guid Id { get; set; }
    public string AlertNumber { get; set; } = string.Empty;
    public string Severity { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public Guid? InspectionId { get; set; }
    public string? InspectionNumber { get; set; }
    public Guid? ItemId { get; set; }
    public string? ItemName { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Resolution { get; set; }
    public string CreatedByName { get; set; } = string.Empty;
    public string? ResolvedByName { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ResolvedAt { get; set; }
}

public class QualityAlertFilterDto
{
    public string? SearchTerm { get; set; }
    public string? Severity { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateQualityAlertDto
{
    public string Severity { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public Guid? InspectionId { get; set; }
    public Guid? ItemId { get; set; }
}

// Dashboard DTOs
public class QCDashboardDto
{
    public int TotalInspectionsToday { get; set; }
    public int PassedInspections { get; set; }
    public int FailedInspections { get; set; }
    public int PendingInspections { get; set; }
    public decimal PassRate { get; set; }
    public int OpenAlerts { get; set; }
    public int CriticalAlerts { get; set; }
    public List<QCTrendDto> DailyTrend { get; set; } = new();
    public List<DefectTypeDto> TopDefects { get; set; } = new();
}

public class QCTrendDto
{
    public DateTime Date { get; set; }
    public int Total { get; set; }
    public int Passed { get; set; }
    public int Failed { get; set; }
}

public class DefectTypeDto
{
    public string DefectType { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal Percentage { get; set; }
}
