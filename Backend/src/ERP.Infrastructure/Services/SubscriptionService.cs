using ERP.Application.DTOs.Subscription;
using ERP.Application.Interfaces;
using ERP.Domain.Entities.Subscription;
using ERP.Domain.Enums;
using ERP.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Services;

public class SubscriptionService : ISubscriptionService
{
    private readonly ERPDbContext _context;

    public SubscriptionService(ERPDbContext context)
    {
        _context = context;
    }

    #region Plans

    public async Task<List<SubscriptionPlanDto>> GetPlansAsync()
    {
        var plans = await _context.SubscriptionPlans
            .Where(p => p.IsActive)
            .OrderBy(p => p.Price)
            .ToListAsync();

        return plans.Select(MapToPlanDto).ToList();
    }

    public async Task<SubscriptionPlanDto?> GetPlanByIdAsync(Guid planId)
    {
        var plan = await _context.SubscriptionPlans
            .FirstOrDefaultAsync(p => p.Id == planId && p.IsActive);

        return plan != null ? MapToPlanDto(plan) : null;
    }

    #endregion

    #region Company Subscriptions

    public async Task<CompanySubscriptionDto?> GetCompanySubscriptionAsync(Guid companyId)
    {
        var subscription = await _context.CompanySubscriptions
            .Include(s => s.Plan)
            .Include(s => s.Company)
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.IsActive);

        return subscription != null ? MapToSubscriptionDto(subscription) : null;
    }

    public async Task<CompanySubscriptionDto> CreateSubscriptionAsync(Guid companyId, Guid planId)
    {
        var plan = await _context.SubscriptionPlans.FindAsync(planId);
        if (plan == null)
            throw new KeyNotFoundException("Plan not found");

        // Check if company already has an active subscription
        var existingSubscription = await _context.CompanySubscriptions
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.IsActive);

        if (existingSubscription != null)
            throw new InvalidOperationException("Company already has an active subscription");

        var startDate = DateTime.UtcNow;
        var endDate = plan.BillingCycle == BillingCycle.Monthly 
            ? startDate.AddMonths(1) 
            : startDate.AddYears(1);

        var subscription = new CompanySubscription
        {
            CompanyId = companyId,
            PlanId = planId,
            StartDate = startDate,
            EndDate = endDate,
            Status = SubscriptionStatus.Active,
            AutoRenew = true,
            IsActive = true,
            CreatedBy = "System"
        };

        _context.CompanySubscriptions.Add(subscription);
        await _context.SaveChangesAsync();

        return await GetCompanySubscriptionAsync(companyId) ?? throw new Exception("Failed to create subscription");
    }

    public async Task<CompanySubscriptionDto> RenewSubscriptionAsync(Guid companyId, int months = 1)
    {
        var subscription = await _context.CompanySubscriptions
            .Include(s => s.Plan)
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.IsActive);

        if (subscription == null)
            throw new KeyNotFoundException("No active subscription found");

        // Extend the end date
        var newEndDate = subscription.EndDate < DateTime.UtcNow 
            ? DateTime.UtcNow.AddMonths(months)
            : subscription.EndDate.AddMonths(months);

        subscription.EndDate = newEndDate;
        subscription.Status = SubscriptionStatus.Active;
        subscription.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetCompanySubscriptionAsync(companyId) ?? throw new Exception("Failed to renew subscription");
    }

    public async Task<CompanySubscriptionDto> UpgradeSubscriptionAsync(Guid companyId, Guid newPlanId)
    {
        var subscription = await _context.CompanySubscriptions
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.IsActive);

        if (subscription == null)
            throw new KeyNotFoundException("No active subscription found");

        var newPlan = await _context.SubscriptionPlans.FindAsync(newPlanId);
        if (newPlan == null)
            throw new KeyNotFoundException("New plan not found");

        subscription.PlanId = newPlanId;
        subscription.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetCompanySubscriptionAsync(companyId) ?? throw new Exception("Failed to upgrade subscription");
    }

    public async Task CancelSubscriptionAsync(Guid companyId, string reason)
    {
        var subscription = await _context.CompanySubscriptions
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.IsActive);

        if (subscription == null)
            throw new KeyNotFoundException("No active subscription found");

        subscription.Status = SubscriptionStatus.Cancelled;
        subscription.AutoRenew = false;
        subscription.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }

    public async Task<bool> CheckSubscriptionValidAsync(Guid companyId)
    {
        var subscription = await _context.CompanySubscriptions
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.IsActive);

        if (subscription == null)
            return false;

        return subscription.Status == SubscriptionStatus.Active && 
               subscription.EndDate > DateTime.UtcNow;
    }

    #endregion

    #region Payments

    public async Task<List<PaymentDto>> GetPaymentHistoryAsync(Guid companyId, int page = 1, int pageSize = 10)
    {
        var payments = await _context.Payments
            .Include(p => p.Subscription).ThenInclude(s => s.Plan)
            .Where(p => p.Subscription.CompanyId == companyId)
            .OrderByDescending(p => p.PaymentDate)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return payments.Select(MapToPaymentDto).ToList();
    }

    public async Task<PaymentDto> RecordPaymentAsync(Guid companyId, CreatePaymentDto dto)
    {
        var subscription = await _context.CompanySubscriptions
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.IsActive);

        if (subscription == null)
            throw new KeyNotFoundException("No active subscription found");

        var paymentRef = await GeneratePaymentRefAsync();

        var payment = new Payment
        {
            SubscriptionId = subscription.Id,
            Amount = dto.Amount,
            Currency = "THB",
            PaymentMethod = dto.PaymentMethod,
            PaymentDate = DateTime.UtcNow,
            TransactionRef = dto.TransactionRef,
            PaymentRef = paymentRef,
            Status = PaymentStatus.Pending,
            Notes = dto.Notes,
            CreatedBy = "System"
        };

        _context.Payments.Add(payment);
        await _context.SaveChangesAsync();

        return MapToPaymentDto(payment);
    }

    public async Task<PaymentDto> ConfirmPaymentAsync(Guid paymentId, Guid userId)
    {
        var payment = await _context.Payments
            .Include(p => p.Subscription)
            .FirstOrDefaultAsync(p => p.Id == paymentId);

        if (payment == null)
            throw new KeyNotFoundException("Payment not found");

        payment.Status = PaymentStatus.Completed;
        payment.UpdatedBy = userId.ToString();
        payment.UpdatedAt = DateTime.UtcNow;

        // Extend subscription if payment is for renewal
        if (payment.Subscription != null)
        {
            var subscription = payment.Subscription;
            subscription.EndDate = subscription.EndDate < DateTime.UtcNow 
                ? DateTime.UtcNow.AddMonths(1)
                : subscription.EndDate.AddMonths(1);
            subscription.Status = SubscriptionStatus.Active;
        }

        await _context.SaveChangesAsync();

        return MapToPaymentDto(payment);
    }

    public async Task<PaymentDto> RejectPaymentAsync(Guid paymentId, Guid userId, string reason)
    {
        var payment = await _context.Payments
            .FirstOrDefaultAsync(p => p.Id == paymentId);

        if (payment == null)
            throw new KeyNotFoundException("Payment not found");

        payment.Status = PaymentStatus.Failed;
        payment.Notes = $"{payment.Notes}\n[Rejected: {reason}]";
        payment.UpdatedBy = userId.ToString();
        payment.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return MapToPaymentDto(payment);
    }

    #endregion

    #region Usage

    public async Task<UsageStatisticsDto> GetUsageStatisticsAsync(Guid companyId)
    {
        var subscription = await _context.CompanySubscriptions
            .Include(s => s.Plan)
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.IsActive);

        if (subscription == null)
            throw new KeyNotFoundException("No active subscription found");

        var userCount = await _context.Users
            .CountAsync(u => u.CompanyId == companyId && !u.IsDeleted);

        // Calculate storage (placeholder - would need actual file storage tracking)
        var storageUsedGB = 0m; // This would come from actual file storage service

        return new UsageStatisticsDto
        {
            UsersCount = userCount,
            UsersLimit = subscription.Plan?.MaxUsers ?? 0,
            StorageUsedGB = storageUsedGB,
            StorageLimitGB = subscription.Plan?.StorageLimitGB ?? 0,
            ModulesEnabled = GetEnabledModules(subscription.Plan),
            DaysRemaining = (subscription.EndDate - DateTime.UtcNow).Days,
            SubscriptionEndDate = subscription.EndDate,
            IsExpiringSoon = (subscription.EndDate - DateTime.UtcNow).Days <= 7
        };
    }

    #endregion

    #region Private Methods

    private async Task<string> GeneratePaymentRefAsync()
    {
        var year = DateTime.UtcNow.Year;
        var lastPayment = await _context.Payments
            .Where(p => p.PaymentRef.StartsWith($"PAY-{year}"))
            .OrderByDescending(p => p.PaymentRef)
            .FirstOrDefaultAsync();

        int sequence = 1;
        if (lastPayment != null)
        {
            var parts = lastPayment.PaymentRef.Split('-');
            if (parts.Length >= 3 && int.TryParse(parts[2], out int lastSeq))
            {
                sequence = lastSeq + 1;
            }
        }

        return $"PAY-{year}-{sequence:D4}";
    }

    private static List<string> GetEnabledModules(SubscriptionPlan? plan)
    {
        if (plan == null)
            return new List<string>();

        // Base modules for all plans
        var modules = new List<string> { "Sales", "Inventory", "Purchase" };

        // Add modules based on plan tier
        if (plan.Price >= 3500)
        {
            modules.AddRange(new[] { "Production", "QC", "Maintenance" });
        }

        if (plan.Price >= 7500)
        {
            modules.AddRange(new[] { "HR", "Accounting", "Advanced Reports" });
        }

        return modules;
    }

    private static SubscriptionPlanDto MapToPlanDto(SubscriptionPlan plan)
    {
        return new SubscriptionPlanDto
        {
            Id = plan.Id,
            Name = plan.Name,
            Description = plan.Description,
            Price = plan.Price,
            Currency = plan.Currency,
            BillingCycle = plan.BillingCycle.ToString(),
            MaxUsers = plan.MaxUsers,
            StorageLimitGB = plan.StorageLimitGB,
            Features = plan.Features?.Split(',').ToList() ?? new List<string>(),
            IsActive = plan.IsActive
        };
    }

    private static CompanySubscriptionDto MapToSubscriptionDto(CompanySubscription subscription)
    {
        return new CompanySubscriptionDto
        {
            Id = subscription.Id,
            CompanyId = subscription.CompanyId,
            CompanyName = subscription.Company?.Name ?? "",
            PlanId = subscription.PlanId,
            PlanName = subscription.Plan?.Name ?? "",
            Price = subscription.Plan?.Price ?? 0,
            StartDate = subscription.StartDate,
            EndDate = subscription.EndDate,
            Status = subscription.Status.ToString(),
            AutoRenew = subscription.AutoRenew,
            DaysRemaining = Math.Max(0, (subscription.EndDate - DateTime.UtcNow).Days),
            IsExpired = subscription.EndDate < DateTime.UtcNow
        };
    }

    private static PaymentDto MapToPaymentDto(Payment payment)
    {
        return new PaymentDto
        {
            Id = payment.Id,
            PaymentRef = payment.PaymentRef,
            Amount = payment.Amount,
            Currency = payment.Currency,
            PaymentMethod = payment.PaymentMethod.ToString(),
            PaymentDate = payment.PaymentDate,
            TransactionRef = payment.TransactionRef,
            Status = payment.Status.ToString(),
            Notes = payment.Notes,
            PlanName = payment.Subscription?.Plan?.Name ?? ""
        };
    }

    #endregion
}
