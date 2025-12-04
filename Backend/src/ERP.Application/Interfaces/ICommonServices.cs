using ERP.Application.DTOs.Auth;

namespace ERP.Application.Interfaces;

/// <summary>
/// Interface for common repository operations
/// </summary>
public interface IRepository<T> where T : class
{
    Task<T?> GetByIdAsync(Guid id);
    Task<IEnumerable<T>> GetAllAsync();
    Task<T> AddAsync(T entity);
    Task UpdateAsync(T entity);
    Task DeleteAsync(T entity);
    Task<bool> ExistsAsync(Guid id);
}

/// <summary>
/// Interface for Unit of Work pattern
/// </summary>
public interface IUnitOfWork : IDisposable
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    Task BeginTransactionAsync();
    Task CommitTransactionAsync();
    Task RollbackTransactionAsync();
}

/// <summary>
/// Interface for current user context
/// </summary>
public interface ICurrentUserService
{
    Guid? UserId { get; }
    Guid? CompanyId { get; }
    string? Email { get; }
    IEnumerable<string> Roles { get; }
    IEnumerable<string> Permissions { get; }
    bool IsAuthenticated { get; }
}

/// <summary>
/// Interface for date time service
/// </summary>
public interface IDateTimeService
{
    DateTime Now { get; }
    DateTime UtcNow { get; }
}

/// <summary>
/// Interface for email service
/// </summary>
public interface IEmailService
{
    Task SendEmailAsync(string to, string subject, string body);
    Task SendEmailAsync(string to, string subject, string templateName, object model);
    Task SendWelcomeEmailAsync(string to, string username);
    Task SendPasswordResetEmailAsync(string to, string resetToken);
    Task SendSubscriptionExpiryReminderAsync(string to, string companyName, DateTime expiryDate);
    Task SendPaymentConfirmationAsync(string to, string transactionId, decimal amount);
}

/// <summary>
/// Interface for file storage service
/// </summary>
public interface IFileStorageService
{
    Task<string> UploadFileAsync(Stream fileStream, string fileName, string contentType, string folder);
    Task<Stream> DownloadFileAsync(string filePath);
    Task DeleteFileAsync(string filePath);
    Task<bool> FileExistsAsync(string filePath);
    string GetFileUrl(string filePath);
}

/// <summary>
/// Interface for QR code generation service (PromptPay)
/// </summary>
public interface IPromptPayService
{
    /// <summary>
    /// Generate PromptPay QR code for payment
    /// </summary>
    /// <param name="amount">Payment amount in THB</param>
    /// <param name="referenceNo">Reference number for payment tracking</param>
    /// <returns>Base64 encoded QR code image</returns>
    Task<string> GenerateQRCodeAsync(decimal amount, string referenceNo);
    
    /// <summary>
    /// Verify payment status (mock for demo, real implementation needs bank API)
    /// </summary>
    Task<bool> VerifyPaymentAsync(string referenceNo, decimal expectedAmount);
}

/// <summary>
/// Interface for caching service
/// </summary>
public interface ICacheService
{
    Task<T?> GetAsync<T>(string key);
    Task SetAsync<T>(string key, T value, TimeSpan? expiration = null);
    Task RemoveAsync(string key);
    Task<bool> ExistsAsync(string key);
}
