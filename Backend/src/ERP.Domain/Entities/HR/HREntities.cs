using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.HR;

/// <summary>
/// Employee master
/// </summary>
public class Employee : BaseCompanyEntity
{
    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? FirstNameTh { get; set; }
    public string? LastNameTh { get; set; }
    public string? NickName { get; set; }
    public string? IdCard { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public string? EmergencyContact { get; set; }
    public string? EmergencyPhone { get; set; }
    public DateTime HireDate { get; set; }
    public DateTime? TerminationDate { get; set; }
    public string? Department { get; set; }
    public string? Position { get; set; }
    public Guid? ManagerId { get; set; }
    public EmployeeStatus Status { get; set; } = EmployeeStatus.Active;
    public string? WorkEmail { get; set; }
    public string? WorkPhone { get; set; }
    public Guid? DefaultShiftId { get; set; }
    public Guid? UserId { get; set; }
    public string? ImageUrl { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Employee? Manager { get; set; }
    public virtual Shift? DefaultShift { get; set; }
    public virtual Core.User? User { get; set; }
    public virtual ICollection<Employee> Subordinates { get; set; } = new List<Employee>();
    public virtual ICollection<EmployeeShift> EmployeeShifts { get; set; } = new List<EmployeeShift>();
    public virtual ICollection<AttendanceRecord> AttendanceRecords { get; set; } = new List<AttendanceRecord>();
    
    // Helper
    public string FullName => $"{FirstName} {LastName}".Trim();
    public string FullNameTh => $"{FirstNameTh} {LastNameTh}".Trim();
}

/// <summary>
/// Work Shift definition
/// </summary>
public class Shift : BaseCompanyEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public ShiftType Type { get; set; } = ShiftType.Morning;
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public TimeSpan? BreakStartTime { get; set; }
    public TimeSpan? BreakEndTime { get; set; }
    public decimal WorkingHours { get; set; }
    public bool IsOvernight { get; set; } = false;
    public int? GraceMinutesLate { get; set; } = 15;
    public int? GraceMinutesEarly { get; set; } = 15;
    public bool IsActive { get; set; } = true;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ICollection<EmployeeShift> EmployeeShifts { get; set; } = new List<EmployeeShift>();
}

/// <summary>
/// Employee Shift Assignment
/// </summary>
public class EmployeeShift : BaseEntity
{
    public Guid EmployeeId { get; set; }
    public Guid ShiftId { get; set; }
    public DateTime EffectiveDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Employee Employee { get; set; } = null!;
    public virtual Shift Shift { get; set; } = null!;
}

/// <summary>
/// Work Schedule (Calendar)
/// </summary>
public class WorkSchedule : BaseCompanyEntity
{
    public string Name { get; set; } = string.Empty;
    public int Year { get; set; }
    public int Month { get; set; }
    public string? Department { get; set; }
    public bool IsPublished { get; set; } = false;
    public DateTime? PublishedAt { get; set; }
    public Guid? PublishedBy { get; set; }
    
    // Navigation
    public virtual ICollection<WorkScheduleLine> Lines { get; set; } = new List<WorkScheduleLine>();
}

/// <summary>
/// Work Schedule Line
/// </summary>
public class WorkScheduleLine : BaseEntity
{
    public Guid WorkScheduleId { get; set; }
    public Guid EmployeeId { get; set; }
    public DateTime WorkDate { get; set; }
    public Guid? ShiftId { get; set; }
    public bool IsDayOff { get; set; } = false;
    public bool IsHoliday { get; set; } = false;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual WorkSchedule WorkSchedule { get; set; } = null!;
    public virtual Employee Employee { get; set; } = null!;
    public virtual Shift? Shift { get; set; }
}

/// <summary>
/// Attendance Record
/// </summary>
public class AttendanceRecord : BaseCompanyEntity
{
    public Guid EmployeeId { get; set; }
    public DateTime AttendanceDate { get; set; }
    public Guid? ShiftId { get; set; }
    public DateTime? ClockIn { get; set; }
    public DateTime? ClockOut { get; set; }
    public DateTime? BreakStart { get; set; }
    public DateTime? BreakEnd { get; set; }
    public AttendanceStatus Status { get; set; } = AttendanceStatus.Present;
    public decimal? WorkingHours { get; set; }
    public decimal? OvertimeHours { get; set; }
    public int? LateMinutes { get; set; }
    public int? EarlyLeaveMinutes { get; set; }
    public string? Source { get; set; } // Manual, Import, Device
    public string? DeviceId { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Employee Employee { get; set; } = null!;
    public virtual Shift? Shift { get; set; }
}

/// <summary>
/// Attendance Summary (Monthly summary for payroll)
/// </summary>
public class AttendanceSummary : BaseCompanyEntity
{
    public Guid EmployeeId { get; set; }
    public int Year { get; set; }
    public int Month { get; set; }
    public int WorkDays { get; set; }
    public int PresentDays { get; set; }
    public int AbsentDays { get; set; }
    public int LateDays { get; set; }
    public int HalfDays { get; set; }
    public int LeaveDays { get; set; }
    public int HolidayDays { get; set; }
    public decimal TotalWorkingHours { get; set; }
    public decimal TotalOvertimeHours { get; set; }
    public decimal OT1Hours { get; set; } // OT 1.5x
    public decimal OT2Hours { get; set; } // OT 2x
    public decimal OT3Hours { get; set; } // OT 3x
    public int TotalLateMinutes { get; set; }
    public int TotalEarlyLeaveMinutes { get; set; }
    public bool IsApproved { get; set; } = false;
    public Guid? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Employee Employee { get; set; } = null!;
}

/// <summary>
/// Holiday Calendar
/// </summary>
public class Holiday : BaseCompanyEntity
{
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public DateTime Date { get; set; }
    public string? Type { get; set; } // Public, Company, Optional
    public bool IsRecurring { get; set; } = false;
    public string? Notes { get; set; }
}
