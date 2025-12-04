using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.QualityControl;

/// <summary>
/// QC Inspection
/// </summary>
public class QCInspection : BaseCompanyEntity
{
    public string InspectionNumber { get; set; } = string.Empty;
    public DateTime InspectionDate { get; set; }
    public QCType Type { get; set; }
    public string? ReferenceType { get; set; } // GR, MO, DO
    public Guid? ReferenceId { get; set; }
    public string? ReferenceNumber { get; set; }
    public Guid ItemId { get; set; }
    public decimal InspectedQuantity { get; set; }
    public decimal PassedQuantity { get; set; }
    public decimal FailedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public QCResult Result { get; set; } = QCResult.Pending;
    public QCDecision Decision { get; set; } = QCDecision.Hold;
    public Guid? InspectorId { get; set; }
    public string? Notes { get; set; }
    public Guid? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    
    // Navigation
    public virtual Inventory.Item Item { get; set; } = null!;
    public virtual ICollection<QCInspectionLine> Lines { get; set; } = new List<QCInspectionLine>();
    public virtual ICollection<QCDefect> Defects { get; set; } = new List<QCDefect>();
}

/// <summary>
/// QC Inspection line (Check items)
/// </summary>
public class QCInspectionLine : BaseEntity
{
    public Guid InspectionId { get; set; }
    public int LineNumber { get; set; }
    public Guid CheckItemId { get; set; }
    public string CheckItemName { get; set; } = string.Empty;
    public string? Specification { get; set; }
    public string? MinValue { get; set; }
    public string? MaxValue { get; set; }
    public string? ActualValue { get; set; }
    public QCResult Result { get; set; } = QCResult.Pending;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual QCInspection Inspection { get; set; } = null!;
    public virtual QCCheckItem CheckItem { get; set; } = null!;
}

/// <summary>
/// QC Check Item (Inspection criteria)
/// </summary>
public class QCCheckItem : BaseCompanyEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public string CheckType { get; set; } = "Visual"; // Visual, Measurement, Test
    public string? Unit { get; set; }
    public bool IsActive { get; set; } = true;
    
    // Navigation
    public virtual ICollection<QCCheckItemSpec> Specifications { get; set; } = new List<QCCheckItemSpec>();
}

/// <summary>
/// QC Check Item Specification per Item
/// </summary>
public class QCCheckItemSpec : BaseEntity
{
    public Guid CheckItemId { get; set; }
    public Guid ItemId { get; set; }
    public string? MinValue { get; set; }
    public string? MaxValue { get; set; }
    public string? TargetValue { get; set; }
    public bool IsCritical { get; set; } = false;
    
    // Navigation
    public virtual QCCheckItem CheckItem { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
}

/// <summary>
/// QC Defect record
/// </summary>
public class QCDefect : BaseEntity
{
    public Guid InspectionId { get; set; }
    public Guid? DefectTypeId { get; set; }
    public string DefectDescription { get; set; } = string.Empty;
    public decimal DefectQuantity { get; set; }
    public string? Severity { get; set; } // Critical, Major, Minor
    public string? ImageUrl { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual QCInspection Inspection { get; set; } = null!;
    public virtual QCDefectType? DefectType { get; set; }
}

/// <summary>
/// QC Defect Type master
/// </summary>
public class QCDefectType : BaseCompanyEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public string? Category { get; set; }
    public bool IsActive { get; set; } = true;
}
