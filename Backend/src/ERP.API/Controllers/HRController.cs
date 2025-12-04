using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ERP.Application.DTOs.HR;
using ERP.Application.Interfaces;
using ERP.Domain.Common;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class HRController : ControllerBase
{
    private readonly IHRService _hrService;
    private readonly ICurrentUserService _currentUserService;

    public HRController(IHRService hrService, ICurrentUserService currentUserService)
    {
        _hrService = hrService;
        _currentUserService = currentUserService;
    }

    #region Employees

    [HttpGet("employees")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<PagedResult<EmployeeDto>>> GetEmployees(
        [FromQuery] string? search,
        [FromQuery] Guid? departmentId,
        [FromQuery] Guid? positionId,
        [FromQuery] string? employmentType,
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _hrService.GetEmployeesAsync(tenantId, search, departmentId, positionId, employmentType, status, page, pageSize);
        return Ok(result);
    }

    [HttpGet("employees/{id}")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<EmployeeDetailDto>> GetEmployee(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var employee = await _hrService.GetEmployeeByIdAsync(tenantId, id);
        
        if (employee == null)
            return NotFound();
            
        return Ok(employee);
    }

    [HttpPost("employees")]
    [Authorize(Policy = "HR.Create")]
    public async Task<ActionResult<EmployeeDto>> CreateEmployee([FromBody] CreateEmployeeDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var employee = await _hrService.CreateEmployeeAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetEmployee), new { id = employee.Id }, employee);
    }

    [HttpPut("employees/{id}")]
    [Authorize(Policy = "HR.Edit")]
    public async Task<ActionResult<EmployeeDto>> UpdateEmployee(Guid id, [FromBody] UpdateEmployeeDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var employee = await _hrService.UpdateEmployeeAsync(tenantId, userId, id, dto);
        
        if (employee == null)
            return NotFound();
            
        return Ok(employee);
    }

    [HttpDelete("employees/{id}")]
    [Authorize(Policy = "HR.Delete")]
    public async Task<ActionResult> DeleteEmployee(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _hrService.DeleteEmployeeAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    [HttpPost("employees/{id}/terminate")]
    [Authorize(Policy = "HR.Edit")]
    public async Task<ActionResult<EmployeeDto>> TerminateEmployee(Guid id, [FromBody] TerminateEmployeeDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var employee = await _hrService.TerminateEmployeeAsync(tenantId, userId, id, dto);
        
        if (employee == null)
            return NotFound();
            
        return Ok(employee);
    }

    #endregion

    #region Departments

    [HttpGet("departments")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<List<DepartmentDto>>> GetDepartments([FromQuery] bool? isActive)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _hrService.GetDepartmentsAsync(tenantId, isActive);
        return Ok(result);
    }

    [HttpGet("departments/{id}")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<DepartmentDto>> GetDepartment(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var department = await _hrService.GetDepartmentByIdAsync(tenantId, id);
        
        if (department == null)
            return NotFound();
            
        return Ok(department);
    }

    [HttpPost("departments")]
    [Authorize(Policy = "HR.Create")]
    public async Task<ActionResult<DepartmentDto>> CreateDepartment([FromBody] CreateDepartmentDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var department = await _hrService.CreateDepartmentAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetDepartment), new { id = department.Id }, department);
    }

    [HttpPut("departments/{id}")]
    [Authorize(Policy = "HR.Edit")]
    public async Task<ActionResult<DepartmentDto>> UpdateDepartment(Guid id, [FromBody] UpdateDepartmentDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var department = await _hrService.UpdateDepartmentAsync(tenantId, userId, id, dto);
        
        if (department == null)
            return NotFound();
            
        return Ok(department);
    }

    [HttpDelete("departments/{id}")]
    [Authorize(Policy = "HR.Delete")]
    public async Task<ActionResult> DeleteDepartment(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _hrService.DeleteDepartmentAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Positions

    [HttpGet("positions")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<List<PositionDto>>> GetPositions([FromQuery] Guid? departmentId, [FromQuery] bool? isActive)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _hrService.GetPositionsAsync(tenantId, departmentId, isActive);
        return Ok(result);
    }

    [HttpGet("positions/{id}")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<PositionDto>> GetPosition(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var position = await _hrService.GetPositionByIdAsync(tenantId, id);
        
        if (position == null)
            return NotFound();
            
        return Ok(position);
    }

    [HttpPost("positions")]
    [Authorize(Policy = "HR.Create")]
    public async Task<ActionResult<PositionDto>> CreatePosition([FromBody] CreatePositionDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var position = await _hrService.CreatePositionAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetPosition), new { id = position.Id }, position);
    }

    [HttpPut("positions/{id}")]
    [Authorize(Policy = "HR.Edit")]
    public async Task<ActionResult<PositionDto>> UpdatePosition(Guid id, [FromBody] UpdatePositionDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var position = await _hrService.UpdatePositionAsync(tenantId, userId, id, dto);
        
        if (position == null)
            return NotFound();
            
        return Ok(position);
    }

    [HttpDelete("positions/{id}")]
    [Authorize(Policy = "HR.Delete")]
    public async Task<ActionResult> DeletePosition(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _hrService.DeletePositionAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Leave Management

    [HttpGet("leaves")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<PagedResult<LeaveRequestDto>>> GetLeaveRequests(
        [FromQuery] string? search,
        [FromQuery] Guid? employeeId,
        [FromQuery] string? leaveType,
        [FromQuery] string? status,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _hrService.GetLeaveRequestsAsync(tenantId, search, employeeId, leaveType, status, fromDate, toDate, page, pageSize);
        return Ok(result);
    }

    [HttpGet("leaves/{id}")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<LeaveRequestDto>> GetLeaveRequest(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var leave = await _hrService.GetLeaveRequestByIdAsync(tenantId, id);
        
        if (leave == null)
            return NotFound();
            
        return Ok(leave);
    }

    [HttpPost("leaves")]
    [Authorize(Policy = "HR.Create")]
    public async Task<ActionResult<LeaveRequestDto>> CreateLeaveRequest([FromBody] CreateLeaveRequestDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var leave = await _hrService.CreateLeaveRequestAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetLeaveRequest), new { id = leave.Id }, leave);
    }

    [HttpPost("leaves/{id}/approve")]
    [Authorize(Policy = "HR.Approve")]
    public async Task<ActionResult<LeaveRequestDto>> ApproveLeaveRequest(Guid id, [FromBody] ApproveLeaveDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var leave = await _hrService.ApproveLeaveRequestAsync(tenantId, userId, id, dto);
        
        if (leave == null)
            return NotFound();
            
        return Ok(leave);
    }

    [HttpPost("leaves/{id}/reject")]
    [Authorize(Policy = "HR.Approve")]
    public async Task<ActionResult<LeaveRequestDto>> RejectLeaveRequest(Guid id, [FromBody] RejectLeaveDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var leave = await _hrService.RejectLeaveRequestAsync(tenantId, userId, id, dto.Reason);
        
        if (leave == null)
            return NotFound();
            
        return Ok(leave);
    }

    [HttpDelete("leaves/{id}")]
    [Authorize(Policy = "HR.Delete")]
    public async Task<ActionResult> DeleteLeaveRequest(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _hrService.DeleteLeaveRequestAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Dashboard & Reports

    [HttpGet("dashboard")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<HRDashboardDto>> GetDashboard()
    {
        var tenantId = _currentUserService.TenantId;
        var dashboard = await _hrService.GetDashboardAsync(tenantId);
        return Ok(dashboard);
    }

    [HttpGet("org-chart")]
    [Authorize(Policy = "HR.View")]
    public async Task<ActionResult<List<OrgChartNodeDto>>> GetOrganizationChart()
    {
        var tenantId = _currentUserService.TenantId;
        var orgChart = await _hrService.GetOrganizationChartAsync(tenantId);
        return Ok(orgChart);
    }

    #endregion
}

// DTOs
namespace ERP.Application.DTOs.HR
{
    public record EmployeeDto
    {
        public Guid Id { get; init; }
        public string EmployeeId { get; init; } = string.Empty;
        public string FullName { get; init; } = string.Empty;
        public string? FullNameTh { get; init; }
        public string? NickName { get; init; }
        public string Email { get; init; } = string.Empty;
        public string MobilePhone { get; init; } = string.Empty;
        public Guid DepartmentId { get; init; }
        public string DepartmentName { get; init; } = string.Empty;
        public Guid PositionId { get; init; }
        public string PositionTitle { get; init; } = string.Empty;
        public string EmploymentType { get; init; } = string.Empty;
        public DateTime HireDate { get; init; }
        public string Status { get; init; } = string.Empty;
        public string? PhotoUrl { get; init; }
    }

    public record EmployeeDetailDto : EmployeeDto
    {
        public string? Title { get; init; }
        public string FirstNameEn { get; init; } = string.Empty;
        public string LastNameEn { get; init; } = string.Empty;
        public string? FirstNameTh { get; init; }
        public string? LastNameTh { get; init; }
        public string? Gender { get; init; }
        public DateTime? DateOfBirth { get; init; }
        public string? Nationality { get; init; }
        public string? MaritalStatus { get; init; }
        public string? NationalId { get; init; }
        public string? PassportNumber { get; init; }
        public string? PersonalEmail { get; init; }
        public string? HomePhone { get; init; }
        public string? CurrentAddress { get; init; }
        public string? EmergencyContactName { get; init; }
        public string? EmergencyContactPhone { get; init; }
        public string? EmergencyContactRelation { get; init; }
        public Guid? ManagerId { get; init; }
        public string? ManagerName { get; init; }
        public string? WorkLocation { get; init; }
        public DateTime? ProbationEndDate { get; init; }
        public DateTime? ConfirmationDate { get; init; }
        public DateTime? TerminationDate { get; init; }
        public string SalaryType { get; init; } = string.Empty;
        public decimal BaseSalary { get; init; }
        public string? BankName { get; init; }
        public string? BankAccountNumber { get; init; }
        public string? TaxId { get; init; }
        public string? SocialSecurityNumber { get; init; }
        public bool ProvidentFundMember { get; init; }
        public decimal? ProvidentFundRate { get; init; }
        public DateTime CreatedAt { get; init; }
    }

    public record CreateEmployeeDto
    {
        public string EmployeeId { get; init; } = string.Empty;
        public string? Title { get; init; }
        public string FirstNameEn { get; init; } = string.Empty;
        public string LastNameEn { get; init; } = string.Empty;
        public string? FirstNameTh { get; init; }
        public string? LastNameTh { get; init; }
        public string? NickName { get; init; }
        public string? Gender { get; init; }
        public DateTime? DateOfBirth { get; init; }
        public string? Nationality { get; init; }
        public string? MaritalStatus { get; init; }
        public string? NationalId { get; init; }
        public string Email { get; init; } = string.Empty;
        public string? PersonalEmail { get; init; }
        public string MobilePhone { get; init; } = string.Empty;
        public string? HomePhone { get; init; }
        public string? CurrentAddress { get; init; }
        public string? EmergencyContactName { get; init; }
        public string? EmergencyContactPhone { get; init; }
        public string? EmergencyContactRelation { get; init; }
        public string EmploymentType { get; init; } = "full_time";
        public Guid DepartmentId { get; init; }
        public Guid PositionId { get; init; }
        public Guid? ManagerId { get; init; }
        public string? WorkLocation { get; init; }
        public DateTime HireDate { get; init; }
        public DateTime? ProbationEndDate { get; init; }
        public string SalaryType { get; init; } = "monthly";
        public decimal BaseSalary { get; init; }
        public string? BankName { get; init; }
        public string? BankAccountNumber { get; init; }
        public string? BankAccountName { get; init; }
    }

    public record UpdateEmployeeDto : CreateEmployeeDto
    {
        public string Status { get; init; } = "active";
        public DateTime? ConfirmationDate { get; init; }
        public string? TaxId { get; init; }
        public string? SocialSecurityNumber { get; init; }
        public bool ProvidentFundMember { get; init; }
        public decimal? ProvidentFundRate { get; init; }
    }

    public record TerminateEmployeeDto
    {
        public DateTime TerminationDate { get; init; }
        public string Reason { get; init; } = string.Empty;
        public string TerminationType { get; init; } = "resignation";
        public string? Notes { get; init; }
    }

    public record DepartmentDto
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? NameTh { get; init; }
        public string? Description { get; init; }
        public Guid? ParentDepartmentId { get; init; }
        public string? ParentDepartmentName { get; init; }
        public Guid? ManagerId { get; init; }
        public string? ManagerName { get; init; }
        public int EmployeeCount { get; init; }
        public bool IsActive { get; init; }
    }

    public record CreateDepartmentDto
    {
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? NameTh { get; init; }
        public string? Description { get; init; }
        public Guid? ParentDepartmentId { get; init; }
        public Guid? ManagerId { get; init; }
    }

    public record UpdateDepartmentDto : CreateDepartmentDto
    {
        public bool IsActive { get; init; } = true;
    }

    public record PositionDto
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Title { get; init; } = string.Empty;
        public string? TitleTh { get; init; }
        public string? Description { get; init; }
        public Guid? DepartmentId { get; init; }
        public string? DepartmentName { get; init; }
        public int Level { get; init; }
        public decimal? MinSalary { get; init; }
        public decimal? MaxSalary { get; init; }
        public int EmployeeCount { get; init; }
        public bool IsActive { get; init; }
    }

    public record CreatePositionDto
    {
        public string Code { get; init; } = string.Empty;
        public string Title { get; init; } = string.Empty;
        public string? TitleTh { get; init; }
        public string? Description { get; init; }
        public Guid? DepartmentId { get; init; }
        public int Level { get; init; } = 1;
        public decimal? MinSalary { get; init; }
        public decimal? MaxSalary { get; init; }
    }

    public record UpdatePositionDto : CreatePositionDto
    {
        public bool IsActive { get; init; } = true;
    }

    public record LeaveRequestDto
    {
        public Guid Id { get; init; }
        public string RequestNumber { get; init; } = string.Empty;
        public Guid EmployeeId { get; init; }
        public string EmployeeName { get; init; } = string.Empty;
        public string DepartmentName { get; init; } = string.Empty;
        public string LeaveType { get; init; } = string.Empty;
        public DateTime StartDate { get; init; }
        public DateTime EndDate { get; init; }
        public decimal TotalDays { get; init; }
        public string? Reason { get; init; }
        public string Status { get; init; } = string.Empty;
        public string? ApprovedByName { get; init; }
        public DateTime? ApprovedAt { get; init; }
        public string? RejectionReason { get; init; }
        public DateTime CreatedAt { get; init; }
    }

    public record CreateLeaveRequestDto
    {
        public Guid EmployeeId { get; init; }
        public string LeaveType { get; init; } = string.Empty;
        public DateTime StartDate { get; init; }
        public DateTime EndDate { get; init; }
        public string? Reason { get; init; }
        public string? AttachmentUrl { get; init; }
    }

    public record ApproveLeaveDto
    {
        public string? Notes { get; init; }
    }

    public record RejectLeaveDto
    {
        public string Reason { get; init; } = string.Empty;
    }

    public record HRDashboardDto
    {
        public int TotalEmployees { get; init; }
        public int ActiveEmployees { get; init; }
        public int NewHiresThisMonth { get; init; }
        public int TerminationsThisMonth { get; init; }
        public int PendingLeaveRequests { get; init; }
        public int EmployeesOnLeaveToday { get; init; }
        public int UpcomingBirthdays { get; init; }
        public int UpcomingAnniversaries { get; init; }
        public List<EmployeeByDepartmentDto> EmployeesByDepartment { get; init; } = new();
        public List<EmployeeByStatusDto> EmployeesByStatus { get; init; } = new();
        public List<LeaveByTypeDto> LeavesByType { get; init; } = new();
    }

    public record EmployeeByDepartmentDto
    {
        public string Department { get; init; } = string.Empty;
        public int Count { get; init; }
    }

    public record EmployeeByStatusDto
    {
        public string Status { get; init; } = string.Empty;
        public int Count { get; init; }
    }

    public record LeaveByTypeDto
    {
        public string LeaveType { get; init; } = string.Empty;
        public int Count { get; init; }
        public decimal TotalDays { get; init; }
    }

    public record OrgChartNodeDto
    {
        public Guid Id { get; init; }
        public string EmployeeId { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string Position { get; init; } = string.Empty;
        public string Department { get; init; } = string.Empty;
        public string? PhotoUrl { get; init; }
        public Guid? ManagerId { get; init; }
        public List<OrgChartNodeDto> DirectReports { get; init; } = new();
    }
}
