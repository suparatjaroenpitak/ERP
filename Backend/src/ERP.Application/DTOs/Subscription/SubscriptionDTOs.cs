using ERP.Domain.Enums;

namespace ERP.Application.DTOs.Subscription;

public class SubscriptionDto
{
    public Guid Id { get; set; }
    public Guid CompanyId { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string PlanName { get; set; } = "Enterprise ERP";
    public decimal PricePerMonth { get; set; }
    public string Currency { get; set; } = "THB";
    public SubscriptionStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public DateTime? TrialEndDate { get; set; }
    public DateTime? GracePeriodEndDate { get; set; }
    public int MaxUsers { get; set; }
    public int CurrentUsers { get; set; }
    public int MaxStorageGB { get; set; }
    public decimal UsedStorageGB { get; set; }
    public int DaysRemaining { get; set; }
    public bool IsActive => Status == SubscriptionStatus.Active || Status == SubscriptionStatus.Trial;
    public bool IsExpiringSoon => DaysRemaining <= 7 && DaysRemaining > 0;
}

public class SubscriptionPlanDto
{
    public string Name { get; set; } = "Enterprise ERP";
    public string Description { get; set; } = string.Empty;
    public decimal PricePerMonth { get; set; } = 1500;
    public string Currency { get; set; } = "THB";
    public List<string> Features { get; set; } = new();
    public int MaxUsers { get; set; } = 50;
    public int MaxStorageGB { get; set; } = 10;
    public int TrialDays { get; set; } = 14;
}

public class CreateSubscriptionRequest
{
    public Guid CompanyId { get; set; }
    public string PlanName { get; set; } = "Enterprise ERP";
    public bool StartWithTrial { get; set; } = true;
}

public class RenewSubscriptionRequest
{
    public Guid SubscriptionId { get; set; }
    public int Months { get; set; } = 1;
}

public class PaymentDto
{
    public Guid Id { get; set; }
    public Guid SubscriptionId { get; set; }
    public Guid CompanyId { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string PaymentNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "THB";
    public PaymentMethod Method { get; set; }
    public string MethodName { get; set; } = string.Empty;
    public PaymentStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public DateTime PaymentDate { get; set; }
    public string? TransactionReference { get; set; }
    public string? SlipImageUrl { get; set; }
    public string? Notes { get; set; }
    public DateTime? VerifiedAt { get; set; }
    public string? VerifiedByName { get; set; }
    public string? RejectionReason { get; set; }
}

public class CreatePaymentRequest
{
    public Guid SubscriptionId { get; set; }
    public decimal Amount { get; set; } = 1500;
    public PaymentMethod Method { get; set; } = PaymentMethod.PromptPay;
    public DateTime PaymentDate { get; set; } = DateTime.Today;
    public string? TransactionReference { get; set; }
    public string? SlipImageUrl { get; set; }
    public string? Notes { get; set; }
}

public class VerifyPaymentRequest
{
    public Guid PaymentId { get; set; }
    public bool IsApproved { get; set; }
    public string? RejectionReason { get; set; }
    public string? Notes { get; set; }
}

public class PromptPayQRRequest
{
    public decimal Amount { get; set; } = 1500;
    public string? Reference { get; set; }
}

public class PromptPayQRResponse
{
    public string QRCodeBase64 { get; set; } = string.Empty;
    public string PromptPayNumber { get; set; } = "0957341170";
    public decimal Amount { get; set; }
    public string? Reference { get; set; }
}

public class SubscriptionInvoiceDto
{
    public Guid Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public decimal SubTotal { get; set; }
    public decimal VatRate { get; set; }
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public InvoiceStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public string? PdfUrl { get; set; }
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
}

public class SubscriptionStatusResponse
{
    public SubscriptionDto? Subscription { get; set; }
    public bool HasActiveSubscription { get; set; }
    public bool IsInTrial { get; set; }
    public bool IsInGracePeriod { get; set; }
    public bool IsSuspended { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? ActionRequired { get; set; }
    public DateTime? NextBillingDate { get; set; }
    public decimal? NextBillingAmount { get; set; }
}
