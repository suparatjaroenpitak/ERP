using ERP.Application.DTOs.Common;

namespace ERP.Application.Interfaces;

public interface IHRService
{
    // Employees
    Task<ApiResponse<EmployeeDto>> GetEmployeeByIdAsync(Guid tenantId, Guid id);
    Task<ApiResponse<PagedResult<EmployeeListDto>>> GetEmployeesAsync(Guid tenantId, EmployeeFilterDto filter);
    Task<ApiResponse<EmployeeDto>> CreateEmployeeAsync(Guid tenantId, Guid userId, CreateEmployeeDto dto);
    Task<ApiResponse<EmployeeDto>> UpdateEmployeeAsync(Guid tenantId, Guid userId, Guid id, UpdateEmployeeDto dto);
    Task<ApiResponse<bool>> DeleteEmployeeAsync(Guid tenantId, Guid id);
    Task<ApiResponse<bool>> TerminateEmployeeAsync(Guid tenantId, Guid userId, Guid id, TerminateEmployeeDto dto);
    
    // Departments
    Task<ApiResponse<List<DepartmentDto>>> GetDepartmentsAsync(Guid tenantId);
    Task<ApiResponse<DepartmentDto>> CreateDepartmentAsync(Guid tenantId, CreateDepartmentDto dto);
    Task<ApiResponse<DepartmentDto>> UpdateDepartmentAsync(Guid tenantId, Guid id, UpdateDepartmentDto dto);
    Task<ApiResponse<bool>> DeleteDepartmentAsync(Guid tenantId, Guid id);
    
    // Positions
    Task<ApiResponse<List<PositionDto>>> GetPositionsAsync(Guid tenantId, Guid? departmentId);
    Task<ApiResponse<PositionDto>> CreatePositionAsync(Guid tenantId, CreatePositionDto dto);
    Task<ApiResponse<PositionDto>> UpdatePositionAsync(Guid tenantId, Guid id, UpdatePositionDto dto);
    Task<ApiResponse<bool>> DeletePositionAsync(Guid tenantId, Guid id);
    
    // Attendance
    Task<ApiResponse<AttendanceDto>> GetAttendanceByIdAsync(Guid tenantId, Guid id);
    Task<ApiResponse<PagedResult<AttendanceListDto>>> GetAttendancesAsync(Guid tenantId, AttendanceFilterDto filter);
    Task<ApiResponse<AttendanceDto>> CreateAttendanceAsync(Guid tenantId, Guid userId, CreateAttendanceDto dto);
    Task<ApiResponse<AttendanceDto>> CheckInAsync(Guid tenantId, Guid employeeId);
    Task<ApiResponse<AttendanceDto>> CheckOutAsync(Guid tenantId, Guid employeeId);
    Task<ApiResponse<List<AttendanceSummaryDto>>> GetAttendanceSummaryAsync(Guid tenantId, Guid employeeId, int year, int month);
    
    // Leave
    Task<ApiResponse<LeaveRequestDto>> GetLeaveRequestByIdAsync(Guid tenantId, Guid id);
    Task<ApiResponse<PagedResult<LeaveRequestListDto>>> GetLeaveRequestsAsync(Guid tenantId, LeaveRequestFilterDto filter);
    Task<ApiResponse<LeaveRequestDto>> CreateLeaveRequestAsync(Guid tenantId, Guid userId, CreateLeaveRequestDto dto);
    Task<ApiResponse<LeaveRequestDto>> ApproveLeaveRequestAsync(Guid tenantId, Guid userId, Guid id, string? remarks);
    Task<ApiResponse<LeaveRequestDto>> RejectLeaveRequestAsync(Guid tenantId, Guid userId, Guid id, string reason);
    Task<ApiResponse<LeaveBalanceDto>> GetLeaveBalanceAsync(Guid tenantId, Guid employeeId, int year);
    
    // Payroll
    Task<ApiResponse<PayrollDto>> GetPayrollByIdAsync(Guid tenantId, Guid id);
    Task<ApiResponse<PagedResult<PayrollListDto>>> GetPayrollsAsync(Guid tenantId, PayrollFilterDto filter);
    Task<ApiResponse<PayrollDto>> CreatePayrollAsync(Guid tenantId, Guid userId, CreatePayrollDto dto);
    Task<ApiResponse<PayrollDto>> ProcessPayrollAsync(Guid tenantId, Guid userId, Guid id);
    Task<ApiResponse<bool>> ApprovePayrollAsync(Guid tenantId, Guid userId, Guid id);
    
    // Dashboard
    Task<ApiResponse<HRDashboardDto>> GetDashboardAsync(Guid tenantId);
}

// Employee DTOs
public class EmployeeDto
{
    public Guid Id { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? FirstNameTh { get; set; }
    public string? LastNameTh { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? NationalId { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public Guid DepartmentId { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public Guid PositionId { get; set; }
    public string PositionName { get; set; } = string.Empty;
    public Guid? ManagerId { get; set; }
    public string? ManagerName { get; set; }
    public DateTime HireDate { get; set; }
    public DateTime? TerminationDate { get; set; }
    public string EmploymentType { get; set; } = string.Empty;
    public string EmploymentStatus { get; set; } = string.Empty;
    public decimal BaseSalary { get; set; }
    public string? BankAccount { get; set; }
    public string? BankName { get; set; }
    public string? TaxId { get; set; }
    public string? SocialSecurityNo { get; set; }
    public string? ProfileImageUrl { get; set; }
    public Guid? UserId { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class EmployeeListDto
{
    public Guid Id { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public string PositionName { get; set; } = string.Empty;
    public string EmploymentStatus { get; set; } = string.Empty;
    public DateTime HireDate { get; set; }
    public bool IsActive { get; set; }
}

public class EmployeeFilterDto
{
    public string? SearchTerm { get; set; }
    public Guid? DepartmentId { get; set; }
    public Guid? PositionId { get; set; }
    public string? EmploymentType { get; set; }
    public string? EmploymentStatus { get; set; }
    public bool? IsActive { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateEmployeeDto
{
    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? FirstNameTh { get; set; }
    public string? LastNameTh { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? NationalId { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public Guid DepartmentId { get; set; }
    public Guid PositionId { get; set; }
    public Guid? ManagerId { get; set; }
    public DateTime HireDate { get; set; }
    public string EmploymentType { get; set; } = "full-time";
    public decimal BaseSalary { get; set; }
    public string? BankAccount { get; set; }
    public string? BankName { get; set; }
    public string? TaxId { get; set; }
    public string? SocialSecurityNo { get; set; }
    public bool CreateUserAccount { get; set; }
}

public class UpdateEmployeeDto : CreateEmployeeDto
{
    public string EmploymentStatus { get; set; } = "active";
    public bool IsActive { get; set; } = true;
}

public class TerminateEmployeeDto
{
    public DateTime TerminationDate { get; set; }
    public string Reason { get; set; } = string.Empty;
}

// Department DTOs
public class DepartmentDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public Guid? ParentDepartmentId { get; set; }
    public string? ParentDepartmentName { get; set; }
    public Guid? ManagerId { get; set; }
    public string? ManagerName { get; set; }
    public int EmployeeCount { get; set; }
    public bool IsActive { get; set; }
}

public class CreateDepartmentDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public Guid? ParentDepartmentId { get; set; }
    public Guid? ManagerId { get; set; }
}

public class UpdateDepartmentDto : CreateDepartmentDto
{
    public bool IsActive { get; set; } = true;
}

// Position DTOs
public class PositionDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? TitleTh { get; set; }
    public Guid? DepartmentId { get; set; }
    public string? DepartmentName { get; set; }
    public int Level { get; set; }
    public decimal? MinSalary { get; set; }
    public decimal? MaxSalary { get; set; }
    public int EmployeeCount { get; set; }
    public bool IsActive { get; set; }
}

public class CreatePositionDto
{
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? TitleTh { get; set; }
    public Guid? DepartmentId { get; set; }
    public int Level { get; set; }
    public decimal? MinSalary { get; set; }
    public decimal? MaxSalary { get; set; }
}

public class UpdatePositionDto : CreatePositionDto
{
    public bool IsActive { get; set; } = true;
}

// Attendance DTOs
public class AttendanceDto
{
    public Guid Id { get; set; }
    public Guid EmployeeId { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string EmployeeName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public DateTime? CheckInTime { get; set; }
    public DateTime? CheckOutTime { get; set; }
    public string? CheckInLocation { get; set; }
    public string? CheckOutLocation { get; set; }
    public decimal? WorkHours { get; set; }
    public decimal? OvertimeHours { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

public class AttendanceListDto
{
    public Guid Id { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public DateTime? CheckInTime { get; set; }
    public DateTime? CheckOutTime { get; set; }
    public decimal? WorkHours { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class AttendanceFilterDto
{
    public Guid? EmployeeId { get; set; }
    public Guid? DepartmentId { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateAttendanceDto
{
    public Guid EmployeeId { get; set; }
    public DateTime Date { get; set; }
    public DateTime? CheckInTime { get; set; }
    public DateTime? CheckOutTime { get; set; }
    public string Status { get; set; } = "present";
    public string? Notes { get; set; }
}

public class AttendanceSummaryDto
{
    public int TotalWorkDays { get; set; }
    public int PresentDays { get; set; }
    public int AbsentDays { get; set; }
    public int LateDays { get; set; }
    public int LeaveDays { get; set; }
    public decimal TotalWorkHours { get; set; }
    public decimal TotalOvertimeHours { get; set; }
}

// Leave DTOs
public class LeaveRequestDto
{
    public Guid Id { get; set; }
    public string RequestNumber { get; set; } = string.Empty;
    public Guid EmployeeId { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string EmployeeName { get; set; } = string.Empty;
    public string LeaveType { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal TotalDays { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public Guid? ApprovedById { get; set; }
    public string? ApprovedByName { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? ApproverRemarks { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class LeaveRequestListDto
{
    public Guid Id { get; set; }
    public string RequestNumber { get; set; } = string.Empty;
    public string EmployeeName { get; set; } = string.Empty;
    public string LeaveType { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal TotalDays { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class LeaveRequestFilterDto
{
    public Guid? EmployeeId { get; set; }
    public Guid? DepartmentId { get; set; }
    public string? LeaveType { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateLeaveRequestDto
{
    public Guid EmployeeId { get; set; }
    public string LeaveType { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class LeaveBalanceDto
{
    public Guid EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public int Year { get; set; }
    public List<LeaveTypeBalanceDto> Balances { get; set; } = new();
}

public class LeaveTypeBalanceDto
{
    public string LeaveType { get; set; } = string.Empty;
    public decimal Entitled { get; set; }
    public decimal Used { get; set; }
    public decimal Pending { get; set; }
    public decimal Remaining { get; set; }
}

// Payroll DTOs
public class PayrollDto
{
    public Guid Id { get; set; }
    public string PayrollNumber { get; set; } = string.Empty;
    public Guid EmployeeId { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string EmployeeName { get; set; } = string.Empty;
    public int Year { get; set; }
    public int Month { get; set; }
    public DateTime PayPeriodStart { get; set; }
    public DateTime PayPeriodEnd { get; set; }
    public decimal BaseSalary { get; set; }
    public decimal Allowances { get; set; }
    public decimal OvertimePay { get; set; }
    public decimal Bonus { get; set; }
    public decimal GrossPay { get; set; }
    public decimal SocialSecurity { get; set; }
    public decimal Tax { get; set; }
    public decimal OtherDeductions { get; set; }
    public decimal TotalDeductions { get; set; }
    public decimal NetPay { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime? PaidAt { get; set; }
    public List<PayrollItemDto> Items { get; set; } = new();
}

public class PayrollItemDto
{
    public string ItemType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public bool IsDeduction { get; set; }
}

public class PayrollListDto
{
    public Guid Id { get; set; }
    public string PayrollNumber { get; set; } = string.Empty;
    public string EmployeeName { get; set; } = string.Empty;
    public string Period { get; set; } = string.Empty;
    public decimal GrossPay { get; set; }
    public decimal NetPay { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class PayrollFilterDto
{
    public Guid? EmployeeId { get; set; }
    public Guid? DepartmentId { get; set; }
    public int? Year { get; set; }
    public int? Month { get; set; }
    public string? Status { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreatePayrollDto
{
    public Guid EmployeeId { get; set; }
    public int Year { get; set; }
    public int Month { get; set; }
    public decimal? OvertimeHours { get; set; }
    public decimal? Bonus { get; set; }
    public List<CreatePayrollItemDto>? AdditionalItems { get; set; }
}

public class CreatePayrollItemDto
{
    public string ItemType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public bool IsDeduction { get; set; }
}

// Dashboard DTOs
public class HRDashboardDto
{
    public int TotalEmployees { get; set; }
    public int ActiveEmployees { get; set; }
    public int NewHiresThisMonth { get; set; }
    public int TerminationsThisMonth { get; set; }
    public decimal TurnoverRate { get; set; }
    public int PendingLeaveRequests { get; set; }
    public int EmployeesOnLeaveToday { get; set; }
    public int AttendanceToday { get; set; }
    public decimal AttendanceRate { get; set; }
    public decimal TotalPayrollThisMonth { get; set; }
    public List<DepartmentHeadcountDto> DepartmentHeadcount { get; set; } = new();
    public List<HiringTrendDto> HiringTrend { get; set; } = new();
    public List<LeaveStatDto> LeaveStats { get; set; } = new();
}

public class DepartmentHeadcountDto
{
    public string DepartmentName { get; set; } = string.Empty;
    public int Headcount { get; set; }
    public decimal Percentage { get; set; }
}

public class HiringTrendDto
{
    public string Month { get; set; } = string.Empty;
    public int Hired { get; set; }
    public int Terminated { get; set; }
}

public class LeaveStatDto
{
    public string LeaveType { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal TotalDays { get; set; }
}
