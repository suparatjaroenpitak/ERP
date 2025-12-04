using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.Subscription;

/// <summary>
/// Subscription entity for tracking company subscriptions
/// </summary>
public class CompanySubscription : BaseEntity
{
    public Guid CompanyId { get; set; }
    public string PlanName { get; set; } = "Enterprise ERP";
    public decimal PricePerMonth { get; set; } = 1500;
    public string Currency { get; set; } = "THB";
    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Trial;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public DateTime? TrialEndDate { get; set; }
    public DateTime? GracePeriodEndDate { get; set; }
    public int MaxUsers { get; set; } = 50;
    public int MaxStorageGB { get; set; } = 10;
    public bool AutoRenew { get; set; } = false;
    public string? CancellationReason { get; set; }
    public DateTime? CancelledAt { get; set; }
    
    // Navigation
    public virtual Entities.Core.Company Company { get; set; } = null!;
    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public virtual ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}

/// <summary>
/// Payment record
/// </summary>
public class Payment : BaseEntity
{
    public Guid SubscriptionId { get; set; }
    public Guid CompanyId { get; set; }
    public string PaymentNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "THB";
    public PaymentMethod Method { get; set; } = PaymentMethod.PromptPay;
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;
    public DateTime PaymentDate { get; set; }
    public string? TransactionReference { get; set; }
    public string? SlipImageUrl { get; set; } // For PromptPay slip upload
    public string? Notes { get; set; }
    public DateTime? VerifiedAt { get; set; }
    public Guid? VerifiedBy { get; set; }
    public string? RejectionReason { get; set; }
    
    // PromptPay specific
    public string? PromptPayNumber { get; set; } = "0957341170";
    public string? QRCodeUrl { get; set; }
    
    // Navigation
    public virtual CompanySubscription Subscription { get; set; } = null!;
    public virtual Entities.Core.Company Company { get; set; } = null!;
}

/// <summary>
/// Invoice for subscription
/// </summary>
public class Invoice : BaseEntity
{
    public Guid SubscriptionId { get; set; }
    public Guid CompanyId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public decimal SubTotal { get; set; }
    public decimal VatRate { get; set; } = 7;
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;
    public string? PdfUrl { get; set; }
    public DateTime? PaidAt { get; set; }
    public Guid? PaymentId { get; set; }
    public string? BillingAddress { get; set; }
    public string? TaxId { get; set; }
    
    // Period
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
    
    // Navigation
    public virtual CompanySubscription Subscription { get; set; } = null!;
    public virtual Entities.Core.Company Company { get; set; } = null!;
    public virtual Payment? Payment { get; set; }
}
