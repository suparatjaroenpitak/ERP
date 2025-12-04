using ERP.Application.DTOs.Subscription;
using ERP.Application.DTOs.Common;

namespace ERP.Application.Interfaces;

public interface ISubscriptionService
{
    // Subscription Plans
    Task<ApiResponse<List<SubscriptionPlanDto>>> GetSubscriptionPlansAsync();
    Task<ApiResponse<SubscriptionPlanDto>> GetSubscriptionPlanByIdAsync(Guid id);
    Task<ApiResponse<SubscriptionPlanDto>> CreateSubscriptionPlanAsync(CreateSubscriptionPlanDto dto);
    Task<ApiResponse<SubscriptionPlanDto>> UpdateSubscriptionPlanAsync(Guid id, UpdateSubscriptionPlanDto dto);
    Task<ApiResponse<bool>> DeleteSubscriptionPlanAsync(Guid id);
    
    // Company Subscriptions
    Task<ApiResponse<CompanySubscriptionDto>> GetCurrentSubscriptionAsync(Guid companyId);
    Task<ApiResponse<CompanySubscriptionDto>> CreateSubscriptionAsync(Guid companyId, CreateSubscriptionDto dto);
    Task<ApiResponse<CompanySubscriptionDto>> RenewSubscriptionAsync(Guid companyId, RenewSubscriptionDto dto);
    Task<ApiResponse<bool>> CancelSubscriptionAsync(Guid companyId, string reason);
    Task<ApiResponse<bool>> SuspendSubscriptionAsync(Guid companyId, string reason);
    Task<ApiResponse<bool>> ReactivateSubscriptionAsync(Guid companyId);
    
    // Payments
    Task<ApiResponse<PaymentDto>> GetPaymentByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<PaymentListDto>>> GetPaymentsAsync(PaymentFilterDto filter);
    Task<ApiResponse<PaymentDto>> CreatePaymentAsync(CreatePaymentDto dto);
    Task<ApiResponse<bool>> ConfirmPaymentAsync(Guid paymentId, ConfirmPaymentDto dto);
    Task<ApiResponse<bool>> RejectPaymentAsync(Guid paymentId, string reason);
    
    // PromptPay
    Task<ApiResponse<PromptPayQRDto>> GeneratePromptPayQRAsync(Guid companyId, decimal amount, string referenceNo);
    Task<ApiResponse<bool>> VerifyPromptPayPaymentAsync(string referenceNo);
    
    // Subscription Checking
    Task<ApiResponse<SubscriptionStatusDto>> CheckSubscriptionStatusAsync(Guid companyId);
    Task<ApiResponse<bool>> HasValidSubscriptionAsync(Guid companyId);
    
    // Notifications
    Task SendExpiryRemindersAsync();
    Task SendPaymentRemindersAsync();
}

// Additional DTOs for Subscription
public class SubscriptionPlanDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public decimal MonthlyPrice { get; set; }
    public decimal YearlyPrice { get; set; }
    public int MaxUsers { get; set; }
    public int MaxStorage { get; set; }
    public List<string> Features { get; set; } = new();
    public bool IsActive { get; set; }
}

public class CreateSubscriptionPlanDto
{
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? Description { get; set; }
    public decimal MonthlyPrice { get; set; }
    public decimal YearlyPrice { get; set; }
    public int MaxUsers { get; set; }
    public int MaxStorage { get; set; }
    public List<string> Features { get; set; } = new();
}

public class UpdateSubscriptionPlanDto : CreateSubscriptionPlanDto
{
    public bool IsActive { get; set; } = true;
}

public class CompanySubscriptionDto
{
    public Guid Id { get; set; }
    public Guid CompanyId { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public Guid PlanId { get; set; }
    public string PlanName { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal AmountPaid { get; set; }
    public int DaysRemaining { get; set; }
    public bool IsExpired { get; set; }
    public bool IsInGracePeriod { get; set; }
}

public class CreateSubscriptionDto
{
    public Guid PlanId { get; set; }
    public string BillingCycle { get; set; } = "Monthly"; // Monthly, Yearly
    public string PaymentMethod { get; set; } = "PromptPay";
}

public class RenewSubscriptionDto
{
    public string BillingCycle { get; set; } = "Monthly";
    public string PaymentMethod { get; set; } = "PromptPay";
}

public class PaymentFilterDto
{
    public Guid? CompanyId { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class PaymentDto
{
    public Guid Id { get; set; }
    public string TransactionNo { get; set; } = string.Empty;
    public Guid CompanyId { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "THB";
    public string PaymentMethod { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime? PaymentDate { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? ReferenceNo { get; set; }
    public string? Notes { get; set; }
}

public class PaymentListDto
{
    public Guid Id { get; set; }
    public string TransactionNo { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class CreatePaymentDto
{
    public Guid CompanyId { get; set; }
    public decimal Amount { get; set; }
    public string PaymentMethod { get; set; } = "PromptPay";
    public string? ReferenceNo { get; set; }
    public string? Notes { get; set; }
}

public class ConfirmPaymentDto
{
    public string? TransactionReference { get; set; }
    public string? ProofImageUrl { get; set; }
    public string? Notes { get; set; }
}

public class PromptPayQRDto
{
    public string QRCodeBase64 { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string ReferenceNo { get; set; } = string.Empty;
    public string PromptPayNumber { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
}

public class SubscriptionStatusDto
{
    public bool IsValid { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime? ExpiryDate { get; set; }
    public int DaysRemaining { get; set; }
    public bool RequiresRenewal { get; set; }
    public bool IsInGracePeriod { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? MessageTh { get; set; }
}
