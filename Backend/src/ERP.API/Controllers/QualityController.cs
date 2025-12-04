using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ERP.Application.DTOs.QualityControl;
using ERP.Application.Interfaces;
using ERP.Domain.Common;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class QualityController : ControllerBase
{
    private readonly IQualityControlService _qcService;
    private readonly ICurrentUserService _currentUserService;

    public QualityController(IQualityControlService qcService, ICurrentUserService currentUserService)
    {
        _qcService = qcService;
        _currentUserService = currentUserService;
    }

    #region QC Inspections

    [HttpGet("inspections")]
    [Authorize(Policy = "QC.View")]
    public async Task<ActionResult<PagedResult<QCInspectionDto>>> GetInspections(
        [FromQuery] string? search,
        [FromQuery] string? inspectionType,
        [FromQuery] string? status,
        [FromQuery] string? overallResult,
        [FromQuery] Guid? itemId,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _qcService.GetInspectionsAsync(tenantId, search, inspectionType, status, overallResult, itemId, fromDate, toDate, page, pageSize);
        return Ok(result);
    }

    [HttpGet("inspections/{id}")]
    [Authorize(Policy = "QC.View")]
    public async Task<ActionResult<QCInspectionDto>> GetInspection(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var inspection = await _qcService.GetInspectionByIdAsync(tenantId, id);
        
        if (inspection == null)
            return NotFound();
            
        return Ok(inspection);
    }

    [HttpPost("inspections")]
    [Authorize(Policy = "QC.Create")]
    public async Task<ActionResult<QCInspectionDto>> CreateInspection([FromBody] CreateQCInspectionDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var inspection = await _qcService.CreateInspectionAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetInspection), new { id = inspection.Id }, inspection);
    }

    [HttpPut("inspections/{id}")]
    [Authorize(Policy = "QC.Edit")]
    public async Task<ActionResult<QCInspectionDto>> UpdateInspection(Guid id, [FromBody] UpdateQCInspectionDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var inspection = await _qcService.UpdateInspectionAsync(tenantId, userId, id, dto);
        
        if (inspection == null)
            return NotFound();
            
        return Ok(inspection);
    }

    [HttpPost("inspections/{id}/complete")]
    [Authorize(Policy = "QC.Edit")]
    public async Task<ActionResult<QCInspectionDto>> CompleteInspection(Guid id, [FromBody] CompleteInspectionDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var inspection = await _qcService.CompleteInspectionAsync(tenantId, userId, id, dto);
        
        if (inspection == null)
            return NotFound();
            
        return Ok(inspection);
    }

    [HttpDelete("inspections/{id}")]
    [Authorize(Policy = "QC.Delete")]
    public async Task<ActionResult> DeleteInspection(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _qcService.DeleteInspectionAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Check Points

    [HttpGet("checkpoints")]
    [Authorize(Policy = "QC.View")]
    public async Task<ActionResult<PagedResult<QCCheckPointDto>>> GetCheckPoints(
        [FromQuery] string? search,
        [FromQuery] string? category,
        [FromQuery] bool? isActive,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _qcService.GetCheckPointsAsync(tenantId, search, category, isActive, page, pageSize);
        return Ok(result);
    }

    [HttpGet("checkpoints/{id}")]
    [Authorize(Policy = "QC.View")]
    public async Task<ActionResult<QCCheckPointDto>> GetCheckPoint(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var checkPoint = await _qcService.GetCheckPointByIdAsync(tenantId, id);
        
        if (checkPoint == null)
            return NotFound();
            
        return Ok(checkPoint);
    }

    [HttpPost("checkpoints")]
    [Authorize(Policy = "QC.Create")]
    public async Task<ActionResult<QCCheckPointDto>> CreateCheckPoint([FromBody] CreateQCCheckPointDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var checkPoint = await _qcService.CreateCheckPointAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetCheckPoint), new { id = checkPoint.Id }, checkPoint);
    }

    [HttpPut("checkpoints/{id}")]
    [Authorize(Policy = "QC.Edit")]
    public async Task<ActionResult<QCCheckPointDto>> UpdateCheckPoint(Guid id, [FromBody] UpdateQCCheckPointDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var checkPoint = await _qcService.UpdateCheckPointAsync(tenantId, userId, id, dto);
        
        if (checkPoint == null)
            return NotFound();
            
        return Ok(checkPoint);
    }

    [HttpDelete("checkpoints/{id}")]
    [Authorize(Policy = "QC.Delete")]
    public async Task<ActionResult> DeleteCheckPoint(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _qcService.DeleteCheckPointAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Dashboard & Reports

    [HttpGet("dashboard")]
    [Authorize(Policy = "QC.View")]
    public async Task<ActionResult<QCDashboardDto>> GetDashboard([FromQuery] DateTime? fromDate, [FromQuery] DateTime? toDate)
    {
        var tenantId = _currentUserService.TenantId;
        var dashboard = await _qcService.GetDashboardAsync(tenantId, fromDate, toDate);
        return Ok(dashboard);
    }

    [HttpGet("reports/defect-analysis")]
    [Authorize(Policy = "QC.View")]
    public async Task<ActionResult<DefectAnalysisReportDto>> GetDefectAnalysisReport(
        [FromQuery] DateTime fromDate,
        [FromQuery] DateTime toDate,
        [FromQuery] Guid? itemId)
    {
        var tenantId = _currentUserService.TenantId;
        var report = await _qcService.GetDefectAnalysisReportAsync(tenantId, fromDate, toDate, itemId);
        return Ok(report);
    }

    #endregion
}

// DTOs
namespace ERP.Application.DTOs.QualityControl
{
    public record QCInspectionDto
    {
        public Guid Id { get; init; }
        public string InspectionNumber { get; init; } = string.Empty;
        public string InspectionType { get; init; } = string.Empty;
        public DateTime InspectionDate { get; init; }
        public string SourceType { get; init; } = string.Empty;
        public string? SourceDocumentNumber { get; init; }
        public Guid ItemId { get; init; }
        public string ItemCode { get; init; } = string.Empty;
        public string ItemName { get; init; } = string.Empty;
        public string? BatchNumber { get; init; }
        public decimal InspectedQuantity { get; init; }
        public decimal SampleSize { get; init; }
        public decimal PassedQuantity { get; init; }
        public decimal FailedQuantity { get; init; }
        public string Unit { get; init; } = string.Empty;
        public string InspectorName { get; init; } = string.Empty;
        public string OverallResult { get; init; } = string.Empty;
        public string Status { get; init; } = string.Empty;
        public string? Disposition { get; init; }
        public string? Findings { get; init; }
        public List<QCCheckItemDto> CheckItems { get; init; } = new();
        public DateTime CreatedAt { get; init; }
    }

    public record QCCheckItemDto
    {
        public Guid Id { get; init; }
        public Guid CheckPointId { get; init; }
        public string CheckPointName { get; init; } = string.Empty;
        public string? Specification { get; init; }
        public decimal? LowerLimit { get; init; }
        public decimal? UpperLimit { get; init; }
        public string? ActualValue { get; init; }
        public decimal? MeasurementValue { get; init; }
        public string? Unit { get; init; }
        public string Result { get; init; } = string.Empty;
        public string? Remarks { get; init; }
    }

    public record CreateQCInspectionDto
    {
        public string InspectionNumber { get; init; } = string.Empty;
        public string InspectionType { get; init; } = "incoming";
        public DateTime InspectionDate { get; init; }
        public string SourceType { get; init; } = "purchase_order";
        public Guid? SourceDocumentId { get; init; }
        public Guid ItemId { get; init; }
        public string? BatchNumber { get; init; }
        public string? LotNumber { get; init; }
        public decimal InspectedQuantity { get; init; }
        public decimal SampleSize { get; init; }
        public string Unit { get; init; } = string.Empty;
        public Guid InspectorId { get; init; }
        public List<CreateQCCheckItemDto> CheckItems { get; init; } = new();
    }

    public record CreateQCCheckItemDto
    {
        public Guid CheckPointId { get; init; }
        public string? ActualValue { get; init; }
        public decimal? MeasurementValue { get; init; }
        public string Result { get; init; } = "na";
        public string? Remarks { get; init; }
    }

    public record UpdateQCInspectionDto : CreateQCInspectionDto
    {
        public decimal PassedQuantity { get; init; }
        public decimal FailedQuantity { get; init; }
        public string Status { get; init; } = string.Empty;
    }

    public record CompleteInspectionDto
    {
        public string OverallResult { get; init; } = string.Empty;
        public string? Disposition { get; init; }
        public string? DispositionNotes { get; init; }
        public string? Findings { get; init; }
        public string? CorrectiveAction { get; init; }
        public decimal PassedQuantity { get; init; }
        public decimal FailedQuantity { get; init; }
    }

    public record QCCheckPointDto
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? NameTh { get; init; }
        public string Category { get; init; } = string.Empty;
        public string? Description { get; init; }
        public string? Specification { get; init; }
        public decimal? LowerLimit { get; init; }
        public decimal? UpperLimit { get; init; }
        public string? TargetValue { get; init; }
        public string? Unit { get; init; }
        public string MeasurementType { get; init; } = string.Empty;
        public bool IsActive { get; init; }
        public int SortOrder { get; init; }
        public DateTime CreatedAt { get; init; }
    }

    public record CreateQCCheckPointDto
    {
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? NameTh { get; init; }
        public string Category { get; init; } = string.Empty;
        public string? Description { get; init; }
        public string? Specification { get; init; }
        public decimal? LowerLimit { get; init; }
        public decimal? UpperLimit { get; init; }
        public string? TargetValue { get; init; }
        public string? Unit { get; init; }
        public string MeasurementType { get; init; } = "visual";
        public int SortOrder { get; init; }
    }

    public record UpdateQCCheckPointDto : CreateQCCheckPointDto
    {
        public bool IsActive { get; init; } = true;
    }

    public record QCDashboardDto
    {
        public int TotalInspections { get; init; }
        public int PendingInspections { get; init; }
        public int PassedInspections { get; init; }
        public int FailedInspections { get; init; }
        public decimal PassRate { get; init; }
        public decimal FailRate { get; init; }
        public List<InspectionTrendDto> DailyTrend { get; init; } = new();
        public List<DefectByCategoryDto> DefectsByCategory { get; init; } = new();
    }

    public record InspectionTrendDto
    {
        public DateTime Date { get; init; }
        public int TotalCount { get; init; }
        public int PassCount { get; init; }
        public int FailCount { get; init; }
    }

    public record DefectByCategoryDto
    {
        public string Category { get; init; } = string.Empty;
        public int Count { get; init; }
        public decimal Percentage { get; init; }
    }

    public record DefectAnalysisReportDto
    {
        public DateTime FromDate { get; init; }
        public DateTime ToDate { get; init; }
        public int TotalInspections { get; init; }
        public int TotalDefects { get; init; }
        public List<DefectDetailDto> Defects { get; init; } = new();
        public List<DefectByCategoryDto> DefectsByCategory { get; init; } = new();
        public List<TopDefectItemDto> TopDefectItems { get; init; } = new();
    }

    public record DefectDetailDto
    {
        public DateTime InspectionDate { get; init; }
        public string InspectionNumber { get; init; } = string.Empty;
        public string ItemCode { get; init; } = string.Empty;
        public string ItemName { get; init; } = string.Empty;
        public string DefectType { get; init; } = string.Empty;
        public decimal DefectQuantity { get; init; }
        public string? Remarks { get; init; }
    }

    public record TopDefectItemDto
    {
        public Guid ItemId { get; init; }
        public string ItemCode { get; init; } = string.Empty;
        public string ItemName { get; init; } = string.Empty;
        public int DefectCount { get; init; }
        public decimal TotalDefectQuantity { get; init; }
    }
}
