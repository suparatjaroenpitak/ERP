using System;
using System.Collections.Generic;
using System.Linq;
using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.Core;

/// <summary>
/// Company/Tenant entity - main multi-tenant entity
/// </summary>
public class Company : BaseEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? TaxId { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? Province { get; set; }
    public string? PostalCode { get; set; }
    public string? Country { get; set; } = "Thailand";
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Website { get; set; }
    public string? LogoUrl { get; set; }
    public string DefaultLanguage { get; set; } = "th";
    public string DefaultCurrency { get; set; } = "THB";
    public string TimeZone { get; set; } = "Asia/Bangkok";
    public bool IsActive { get; set; } = true;
    
    // Navigation properties
    public virtual ICollection<User> Users { get; set; } = new List<User>();
    public virtual ICollection<ERP.Domain.Entities.Subscription.CompanySubscription> Subscriptions { get; set; } = new List<ERP.Domain.Entities.Subscription.CompanySubscription>();
    public virtual CompanySettings? Settings { get; set; }
}

/// <summary>
/// Company-specific settings
/// </summary>
public class CompanySettings : BaseEntity
{
    public Guid CompanyId { get; set; }
    
    // Document Number Formats
    public string QuotationPrefix { get; set; } = "QT";
    public string SalesOrderPrefix { get; set; } = "SO";
    public string DeliveryOrderPrefix { get; set; } = "DO";
    public string InvoicePrefix { get; set; } = "INV";
    public string PurchaseRequisitionPrefix { get; set; } = "PR";
    public string PurchaseOrderPrefix { get; set; } = "PO";
    public string GoodsReceiptPrefix { get; set; } = "GR";
    public string ProductionOrderPrefix { get; set; } = "MO";
    
    // Default values
    public int DefaultPaymentTermDays { get; set; } = 30;
    public int QuotationValidityDays { get; set; } = 30;
    public decimal DefaultVatRate { get; set; } = 7;
    
    // Feature flags
    public bool EnableQC { get; set; } = true;
    public bool EnableMaintenance { get; set; } = true;
    public bool EnableProduction { get; set; } = true;
    public bool EnableMultiWarehouse { get; set; } = true;
    
    // Navigation
    public virtual Company Company { get; set; } = null!;
}

/// <summary>
/// User entity with Identity integration
/// </summary>
public class User : BaseEntity
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? Phone { get; set; }
    public string? AvatarUrl { get; set; }
    public string PreferredLanguage { get; set; } = "th";
    public string PreferredTheme { get; set; } = "light";
    public UserStatus Status { get; set; } = UserStatus.Active;
    public DateTime? LastLoginAt { get; set; }
    public string? LastLoginIp { get; set; }
    public int FailedLoginAttempts { get; set; } = 0;
    public DateTime? LockoutEnd { get; set; }
    public bool EmailConfirmed { get; set; } = false;
    public string? EmailConfirmationToken { get; set; }
    public string? PasswordResetToken { get; set; }
    public DateTime? PasswordResetTokenExpiry { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiry { get; set; }
    
    // Company relationship (nullable for super admin)
    public Guid? CompanyId { get; set; }
    public virtual Company? Company { get; set; }
    
    // Navigation properties
    public virtual ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
    
    // Helper properties
    public string FullName => $"{FirstName} {LastName}".Trim();
    public bool IsSuperAdmin => UserRoles.Any(ur => ur.Role.Name == "SuperAdmin");
}

/// <summary>
/// Role entity
/// </summary>
public class Role : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsSystemRole { get; set; } = false;
    public Guid? CompanyId { get; set; } // Null for system roles
    
    // Navigation properties
    public virtual Company? Company { get; set; }
    public virtual ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
    public virtual ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();
}

/// <summary>
/// Permission entity
/// </summary>
public class Permission : BaseEntity
{
    public string Module { get; set; } = string.Empty; // e.g., "Sales", "Inventory"
    public string Feature { get; set; } = string.Empty; // e.g., "SalesOrder", "StockTransfer"
    public string Action { get; set; } = string.Empty; // e.g., "View", "Create", "Edit", "Delete", "Approve"
    public string Code { get; set; } = string.Empty; // e.g., "sales.salesorder.create"
    public string? Description { get; set; }
    
    // Navigation properties
    public virtual ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();
}

/// <summary>
/// User-Role mapping
/// </summary>
public class UserRole : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid RoleId { get; set; }
    
    // Navigation properties
    public virtual User User { get; set; } = null!;
    public virtual Role Role { get; set; } = null!;
}

/// <summary>
/// Role-Permission mapping
/// </summary>
public class RolePermission : BaseEntity
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }
    
    // Navigation properties
    public virtual Role Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}

/// <summary>
/// Audit log for tracking all changes
/// </summary>
public class AuditLog : BaseEntity
{
    public Guid? UserId { get; set; }
    public Guid? CompanyId { get; set; }
    public string EntityName { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
    public AuditAction Action { get; set; }
    public string? OldValues { get; set; } // JSON
    public string? NewValues { get; set; } // JSON
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public string? AdditionalInfo { get; set; }
    
    // Navigation
    public virtual User? User { get; set; }
    public virtual Company? Company { get; set; }
}

/// <summary>
/// Notification center
/// </summary>
public class Notification : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid? CompanyId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; } = NotificationType.Info;
    public string? Link { get; set; }
    public bool IsRead { get; set; } = false;
    public DateTime? ReadAt { get; set; }
    
    // Navigation
    public virtual User User { get; set; } = null!;
    public virtual Company? Company { get; set; }
}
