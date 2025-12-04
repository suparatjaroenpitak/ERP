using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ERP.Application.DTOs.Maintenance;
using ERP.Application.Interfaces;
using ERP.Domain.Common;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MaintenanceController : ControllerBase
{
    private readonly IMaintenanceService _maintenanceService;
    private readonly ICurrentUserService _currentUserService;

    public MaintenanceController(IMaintenanceService maintenanceService, ICurrentUserService currentUserService)
    {
        _maintenanceService = maintenanceService;
        _currentUserService = currentUserService;
    }

    #region Assets

    [HttpGet("assets")]
    [Authorize(Policy = "Maintenance.View")]
    public async Task<ActionResult<PagedResult<AssetDto>>> GetAssets(
        [FromQuery] string? search,
        [FromQuery] string? assetType,
        [FromQuery] string? status,
        [FromQuery] Guid? departmentId,
        [FromQuery] string? location,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _maintenanceService.GetAssetsAsync(tenantId, search, assetType, status, departmentId, location, page, pageSize);
        return Ok(result);
    }

    [HttpGet("assets/{id}")]
    [Authorize(Policy = "Maintenance.View")]
    public async Task<ActionResult<AssetDto>> GetAsset(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var asset = await _maintenanceService.GetAssetByIdAsync(tenantId, id);
        
        if (asset == null)
            return NotFound();
            
        return Ok(asset);
    }

    [HttpPost("assets")]
    [Authorize(Policy = "Maintenance.Create")]
    public async Task<ActionResult<AssetDto>> CreateAsset([FromBody] CreateAssetDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var asset = await _maintenanceService.CreateAssetAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetAsset), new { id = asset.Id }, asset);
    }

    [HttpPut("assets/{id}")]
    [Authorize(Policy = "Maintenance.Edit")]
    public async Task<ActionResult<AssetDto>> UpdateAsset(Guid id, [FromBody] UpdateAssetDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var asset = await _maintenanceService.UpdateAssetAsync(tenantId, userId, id, dto);
        
        if (asset == null)
            return NotFound();
            
        return Ok(asset);
    }

    [HttpDelete("assets/{id}")]
    [Authorize(Policy = "Maintenance.Delete")]
    public async Task<ActionResult> DeleteAsset(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _maintenanceService.DeleteAssetAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Maintenance Requests

    [HttpGet("requests")]
    [Authorize(Policy = "Maintenance.View")]
    public async Task<ActionResult<PagedResult<MaintenanceRequestDto>>> GetRequests(
        [FromQuery] string? search,
        [FromQuery] string? requestType,
        [FromQuery] string? status,
        [FromQuery] string? priority,
        [FromQuery] Guid? assetId,
        [FromQuery] Guid? assignedToId,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _maintenanceService.GetRequestsAsync(tenantId, search, requestType, status, priority, assetId, assignedToId, fromDate, toDate, page, pageSize);
        return Ok(result);
    }

    [HttpGet("requests/{id}")]
    [Authorize(Policy = "Maintenance.View")]
    public async Task<ActionResult<MaintenanceRequestDto>> GetRequest(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var request = await _maintenanceService.GetRequestByIdAsync(tenantId, id);
        
        if (request == null)
            return NotFound();
            
        return Ok(request);
    }

    [HttpPost("requests")]
    [Authorize(Policy = "Maintenance.Create")]
    public async Task<ActionResult<MaintenanceRequestDto>> CreateRequest([FromBody] CreateMaintenanceRequestDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var request = await _maintenanceService.CreateRequestAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetRequest), new { id = request.Id }, request);
    }

    [HttpPut("requests/{id}")]
    [Authorize(Policy = "Maintenance.Edit")]
    public async Task<ActionResult<MaintenanceRequestDto>> UpdateRequest(Guid id, [FromBody] UpdateMaintenanceRequestDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var request = await _maintenanceService.UpdateRequestAsync(tenantId, userId, id, dto);
        
        if (request == null)
            return NotFound();
            
        return Ok(request);
    }

    [HttpPost("requests/{id}/approve")]
    [Authorize(Policy = "Maintenance.Approve")]
    public async Task<ActionResult<MaintenanceRequestDto>> ApproveRequest(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var request = await _maintenanceService.ApproveRequestAsync(tenantId, userId, id);
        
        if (request == null)
            return NotFound();
            
        return Ok(request);
    }

    [HttpPost("requests/{id}/assign")]
    [Authorize(Policy = "Maintenance.Edit")]
    public async Task<ActionResult<MaintenanceRequestDto>> AssignRequest(Guid id, [FromBody] AssignRequestDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var request = await _maintenanceService.AssignRequestAsync(tenantId, userId, id, dto);
        
        if (request == null)
            return NotFound();
            
        return Ok(request);
    }

    [HttpPost("requests/{id}/start")]
    [Authorize(Policy = "Maintenance.Edit")]
    public async Task<ActionResult<MaintenanceRequestDto>> StartWork(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var request = await _maintenanceService.StartWorkAsync(tenantId, userId, id);
        
        if (request == null)
            return NotFound();
            
        return Ok(request);
    }

    [HttpPost("requests/{id}/complete")]
    [Authorize(Policy = "Maintenance.Edit")]
    public async Task<ActionResult<MaintenanceRequestDto>> CompleteRequest(Guid id, [FromBody] CompleteRequestDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var request = await _maintenanceService.CompleteRequestAsync(tenantId, userId, id, dto);
        
        if (request == null)
            return NotFound();
            
        return Ok(request);
    }

    [HttpPost("requests/{id}/cancel")]
    [Authorize(Policy = "Maintenance.Edit")]
    public async Task<ActionResult<MaintenanceRequestDto>> CancelRequest(Guid id, [FromBody] CancelRequestDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var request = await _maintenanceService.CancelRequestAsync(tenantId, userId, id, dto.Reason);
        
        if (request == null)
            return NotFound();
            
        return Ok(request);
    }

    [HttpDelete("requests/{id}")]
    [Authorize(Policy = "Maintenance.Delete")]
    public async Task<ActionResult> DeleteRequest(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _maintenanceService.DeleteRequestAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Preventive Maintenance Schedules

    [HttpGet("schedules")]
    [Authorize(Policy = "Maintenance.View")]
    public async Task<ActionResult<PagedResult<PMScheduleDto>>> GetSchedules(
        [FromQuery] string? search,
        [FromQuery] Guid? assetId,
        [FromQuery] string? frequency,
        [FromQuery] bool? isActive,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _maintenanceService.GetSchedulesAsync(tenantId, search, assetId, frequency, isActive, page, pageSize);
        return Ok(result);
    }

    [HttpGet("schedules/{id}")]
    [Authorize(Policy = "Maintenance.View")]
    public async Task<ActionResult<PMScheduleDto>> GetSchedule(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var schedule = await _maintenanceService.GetScheduleByIdAsync(tenantId, id);
        
        if (schedule == null)
            return NotFound();
            
        return Ok(schedule);
    }

    [HttpPost("schedules")]
    [Authorize(Policy = "Maintenance.Create")]
    public async Task<ActionResult<PMScheduleDto>> CreateSchedule([FromBody] CreatePMScheduleDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var schedule = await _maintenanceService.CreateScheduleAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetSchedule), new { id = schedule.Id }, schedule);
    }

    [HttpPut("schedules/{id}")]
    [Authorize(Policy = "Maintenance.Edit")]
    public async Task<ActionResult<PMScheduleDto>> UpdateSchedule(Guid id, [FromBody] UpdatePMScheduleDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var schedule = await _maintenanceService.UpdateScheduleAsync(tenantId, userId, id, dto);
        
        if (schedule == null)
            return NotFound();
            
        return Ok(schedule);
    }

    [HttpDelete("schedules/{id}")]
    [Authorize(Policy = "Maintenance.Delete")]
    public async Task<ActionResult> DeleteSchedule(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _maintenanceService.DeleteScheduleAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Dashboard

    [HttpGet("dashboard")]
    [Authorize(Policy = "Maintenance.View")]
    public async Task<ActionResult<MaintenanceDashboardDto>> GetDashboard()
    {
        var tenantId = _currentUserService.TenantId;
        var dashboard = await _maintenanceService.GetDashboardAsync(tenantId);
        return Ok(dashboard);
    }

    [HttpGet("upcoming-pm")]
    [Authorize(Policy = "Maintenance.View")]
    public async Task<ActionResult<List<UpcomingPMDto>>> GetUpcomingPreventiveMaintenance([FromQuery] int days = 30)
    {
        var tenantId = _currentUserService.TenantId;
        var upcoming = await _maintenanceService.GetUpcomingPMAsync(tenantId, days);
        return Ok(upcoming);
    }

    #endregion
}

// DTOs
namespace ERP.Application.DTOs.Maintenance
{
    public record AssetDto
    {
        public Guid Id { get; init; }
        public string AssetCode { get; init; } = string.Empty;
        public string AssetName { get; init; } = string.Empty;
        public string? AssetNameTh { get; init; }
        public string AssetType { get; init; } = string.Empty;
        public string? Category { get; init; }
        public string? Manufacturer { get; init; }
        public string? Model { get; init; }
        public string? SerialNumber { get; init; }
        public string Location { get; init; } = string.Empty;
        public Guid? DepartmentId { get; init; }
        public string? DepartmentName { get; init; }
        public DateTime? PurchaseDate { get; init; }
        public decimal? PurchaseCost { get; init; }
        public DateTime? WarrantyExpiry { get; init; }
        public string Status { get; init; } = string.Empty;
        public string? Condition { get; init; }
        public int? RunningHours { get; init; }
        public DateTime? LastMaintenanceDate { get; init; }
        public DateTime? NextMaintenanceDate { get; init; }
        public DateTime CreatedAt { get; init; }
    }

    public record CreateAssetDto
    {
        public string AssetCode { get; init; } = string.Empty;
        public string AssetName { get; init; } = string.Empty;
        public string? AssetNameTh { get; init; }
        public string AssetType { get; init; } = string.Empty;
        public string? Category { get; init; }
        public string? Manufacturer { get; init; }
        public string? Model { get; init; }
        public string? SerialNumber { get; init; }
        public string Location { get; init; } = string.Empty;
        public Guid? DepartmentId { get; init; }
        public DateTime? PurchaseDate { get; init; }
        public decimal? PurchaseCost { get; init; }
        public DateTime? WarrantyExpiry { get; init; }
        public string? Notes { get; init; }
    }

    public record UpdateAssetDto : CreateAssetDto
    {
        public string Status { get; init; } = "active";
        public string? Condition { get; init; }
        public int? RunningHours { get; init; }
    }

    public record MaintenanceRequestDto
    {
        public Guid Id { get; init; }
        public string RequestNumber { get; init; } = string.Empty;
        public DateTime RequestDate { get; init; }
        public string RequestType { get; init; } = string.Empty;
        public string Priority { get; init; } = string.Empty;
        public Guid AssetId { get; init; }
        public string AssetCode { get; init; } = string.Empty;
        public string AssetName { get; init; } = string.Empty;
        public string? AssetLocation { get; init; }
        public string ProblemCategory { get; init; } = string.Empty;
        public string ProblemDescription { get; init; } = string.Empty;
        public string RequestedByName { get; init; } = string.Empty;
        public string? AssignedToName { get; init; }
        public string? TeamName { get; init; }
        public DateTime? ScheduledStartDate { get; init; }
        public DateTime? ScheduledEndDate { get; init; }
        public DateTime? ActualStartDate { get; init; }
        public DateTime? ActualEndDate { get; init; }
        public decimal? Downtime { get; init; }
        public string Status { get; init; } = string.Empty;
        public string? WorkPerformed { get; init; }
        public string? RootCause { get; init; }
        public string? ActionTaken { get; init; }
        public decimal? EstimatedCost { get; init; }
        public decimal? ActualCost { get; init; }
        public DateTime CreatedAt { get; init; }
    }

    public record CreateMaintenanceRequestDto
    {
        public string RequestNumber { get; init; } = string.Empty;
        public DateTime RequestDate { get; init; }
        public string RequestType { get; init; } = "breakdown";
        public string Priority { get; init; } = "medium";
        public Guid AssetId { get; init; }
        public string ProblemCategory { get; init; } = "mechanical";
        public string ProblemDescription { get; init; } = string.Empty;
        public string? SymptomsObserved { get; init; }
        public Guid RequestedById { get; init; }
        public string? RequesterPhone { get; init; }
        public decimal? EstimatedCost { get; init; }
        public string? Remarks { get; init; }
    }

    public record UpdateMaintenanceRequestDto : CreateMaintenanceRequestDto
    {
        public Guid? AssignedToId { get; init; }
        public Guid? TeamId { get; init; }
        public DateTime? ScheduledStartDate { get; init; }
        public DateTime? ScheduledEndDate { get; init; }
        public decimal? EstimatedDuration { get; init; }
        public string DurationUnit { get; init; } = "hours";
        public string Status { get; init; } = "draft";
    }

    public record AssignRequestDto
    {
        public Guid? AssignedToId { get; init; }
        public Guid? TeamId { get; init; }
        public DateTime? ScheduledStartDate { get; init; }
        public DateTime? ScheduledEndDate { get; init; }
    }

    public record CompleteRequestDto
    {
        public string WorkPerformed { get; init; } = string.Empty;
        public string? RootCause { get; init; }
        public string? ActionTaken { get; init; }
        public string? PartsUsed { get; init; }
        public decimal? Downtime { get; init; }
        public decimal? ActualCost { get; init; }
        public string? Remarks { get; init; }
    }

    public record CancelRequestDto
    {
        public string Reason { get; init; } = string.Empty;
    }

    public record PMScheduleDto
    {
        public Guid Id { get; init; }
        public string ScheduleCode { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public Guid AssetId { get; init; }
        public string AssetCode { get; init; } = string.Empty;
        public string AssetName { get; init; } = string.Empty;
        public string Frequency { get; init; } = string.Empty;
        public int FrequencyValue { get; init; }
        public string FrequencyUnit { get; init; } = string.Empty;
        public DateTime? LastPerformedDate { get; init; }
        public DateTime NextDueDate { get; init; }
        public string? Description { get; init; }
        public string? Checklist { get; init; }
        public decimal? EstimatedDuration { get; init; }
        public Guid? AssignedToId { get; init; }
        public string? AssignedToName { get; init; }
        public bool IsActive { get; init; }
        public DateTime CreatedAt { get; init; }
    }

    public record CreatePMScheduleDto
    {
        public string ScheduleCode { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public Guid AssetId { get; init; }
        public string Frequency { get; init; } = "monthly";
        public int FrequencyValue { get; init; } = 1;
        public string FrequencyUnit { get; init; } = "months";
        public DateTime StartDate { get; init; }
        public string? Description { get; init; }
        public string? Checklist { get; init; }
        public decimal? EstimatedDuration { get; init; }
        public Guid? AssignedToId { get; init; }
    }

    public record UpdatePMScheduleDto : CreatePMScheduleDto
    {
        public bool IsActive { get; init; } = true;
    }

    public record MaintenanceDashboardDto
    {
        public int TotalAssets { get; init; }
        public int ActiveAssets { get; init; }
        public int AssetsUnderMaintenance { get; init; }
        public int OpenRequests { get; init; }
        public int CriticalRequests { get; init; }
        public int HighPriorityRequests { get; init; }
        public int OverdueRequests { get; init; }
        public int CompletedThisMonth { get; init; }
        public decimal AverageResponseTime { get; init; }
        public decimal AverageResolutionTime { get; init; }
        public decimal TotalDowntimeHours { get; init; }
        public decimal TotalMaintenanceCost { get; init; }
        public List<RequestByTypeDto> RequestsByType { get; init; } = new();
        public List<RequestByStatusDto> RequestsByStatus { get; init; } = new();
    }

    public record RequestByTypeDto
    {
        public string Type { get; init; } = string.Empty;
        public int Count { get; init; }
    }

    public record RequestByStatusDto
    {
        public string Status { get; init; } = string.Empty;
        public int Count { get; init; }
    }

    public record UpcomingPMDto
    {
        public Guid ScheduleId { get; init; }
        public string ScheduleName { get; init; } = string.Empty;
        public Guid AssetId { get; init; }
        public string AssetCode { get; init; } = string.Empty;
        public string AssetName { get; init; } = string.Empty;
        public string AssetLocation { get; init; } = string.Empty;
        public DateTime DueDate { get; init; }
        public int DaysUntilDue { get; init; }
        public string? AssignedToName { get; init; }
    }
}
