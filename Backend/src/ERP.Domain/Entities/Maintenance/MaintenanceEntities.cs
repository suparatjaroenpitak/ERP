using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.Maintenance;

/// <summary>
/// Asset/Machine master
/// </summary>
public class Asset : BaseCompanyEntity
{
    public string AssetCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public string? Category { get; set; }
    public string? Location { get; set; }
    public string? Department { get; set; }
    public string? Manufacturer { get; set; }
    public string? Model { get; set; }
    public string? SerialNumber { get; set; }
    public DateTime? PurchaseDate { get; set; }
    public decimal? PurchasePrice { get; set; }
    public DateTime? WarrantyExpiry { get; set; }
    public AssetStatus Status { get; set; } = AssetStatus.Active;
    public DateTime? LastMaintenanceDate { get; set; }
    public DateTime? NextMaintenanceDate { get; set; }
    public int? MaintenanceIntervalDays { get; set; }
    public decimal? TotalOperatingHours { get; set; }
    public string? ImageUrl { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ICollection<MaintenancePlan> MaintenancePlans { get; set; } = new List<MaintenancePlan>();
    public virtual ICollection<MaintenanceJob> MaintenanceJobs { get; set; } = new List<MaintenanceJob>();
}

/// <summary>
/// Preventive Maintenance Plan
/// </summary>
public class MaintenancePlan : BaseCompanyEntity
{
    public string PlanCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public Guid AssetId { get; set; }
    public MaintenanceType Type { get; set; } = MaintenanceType.Preventive;
    public string? Description { get; set; }
    public int IntervalDays { get; set; }
    public int? IntervalHours { get; set; }
    public DateTime? LastExecutionDate { get; set; }
    public DateTime? NextExecutionDate { get; set; }
    public decimal EstimatedDuration { get; set; } // Hours
    public decimal EstimatedCost { get; set; }
    public bool IsActive { get; set; } = true;
    public string? ChecklistItems { get; set; } // JSON array
    public string? RequiredParts { get; set; } // JSON array
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Asset Asset { get; set; } = null!;
    public virtual ICollection<MaintenanceJob> MaintenanceJobs { get; set; } = new List<MaintenanceJob>();
}

/// <summary>
/// Maintenance Job Request
/// </summary>
public class MaintenanceJob : BaseCompanyEntity
{
    public string JobNumber { get; set; } = string.Empty;
    public DateTime RequestDate { get; set; }
    public Guid AssetId { get; set; }
    public Guid? MaintenancePlanId { get; set; }
    public MaintenanceType Type { get; set; }
    public MaintenancePriority Priority { get; set; } = MaintenancePriority.Medium;
    public MaintenanceJobStatus Status { get; set; } = MaintenanceJobStatus.Requested;
    public string? ProblemDescription { get; set; }
    public string? WorkDescription { get; set; }
    public Guid? RequestedBy { get; set; }
    public Guid? AssignedTo { get; set; }
    public DateTime? ScheduledStartDate { get; set; }
    public DateTime? ScheduledEndDate { get; set; }
    public DateTime? ActualStartDate { get; set; }
    public DateTime? ActualEndDate { get; set; }
    public decimal? EstimatedDuration { get; set; }
    public decimal? ActualDuration { get; set; }
    public decimal? EstimatedCost { get; set; }
    public decimal? ActualCost { get; set; }
    public decimal? LaborCost { get; set; }
    public decimal? PartsCost { get; set; }
    public string? RootCause { get; set; }
    public string? ActionTaken { get; set; }
    public string? Notes { get; set; }
    public Guid? CompletedBy { get; set; }
    public DateTime? CompletedAt { get; set; }
    
    // Navigation
    public virtual Asset Asset { get; set; } = null!;
    public virtual MaintenancePlan? MaintenancePlan { get; set; }
    public virtual ICollection<MaintenanceJobPart> Parts { get; set; } = new List<MaintenanceJobPart>();
    public virtual ICollection<MaintenanceJobLabor> Labor { get; set; } = new List<MaintenanceJobLabor>();
}

/// <summary>
/// Maintenance Job Parts used
/// </summary>
public class MaintenanceJobPart : BaseEntity
{
    public Guid MaintenanceJobId { get; set; }
    public Guid ItemId { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitCost { get; set; }
    public decimal TotalCost { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual MaintenanceJob MaintenanceJob { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
}

/// <summary>
/// Maintenance Job Labor hours
/// </summary>
public class MaintenanceJobLabor : BaseEntity
{
    public Guid MaintenanceJobId { get; set; }
    public Guid? TechnicianId { get; set; }
    public string? TechnicianName { get; set; }
    public DateTime WorkDate { get; set; }
    public decimal Hours { get; set; }
    public decimal HourlyRate { get; set; }
    public decimal TotalCost { get; set; }
    public string? Description { get; set; }
    
    // Navigation
    public virtual MaintenanceJob MaintenanceJob { get; set; } = null!;
}

/// <summary>
/// Downtime Record
/// </summary>
public class DowntimeRecord : BaseCompanyEntity
{
    public Guid AssetId { get; set; }
    public Guid? MaintenanceJobId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public decimal? DurationMinutes { get; set; }
    public string DowntimeType { get; set; } = string.Empty; // Planned, Unplanned, Breakdown
    public string? Reason { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Asset Asset { get; set; } = null!;
    public virtual MaintenanceJob? MaintenanceJob { get; set; }
}
