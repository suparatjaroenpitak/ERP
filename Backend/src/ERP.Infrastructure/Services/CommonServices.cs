using ERP.Application.Interfaces;

namespace ERP.Infrastructure.Services;

/// <summary>
/// DateTime service implementation
/// </summary>
public class DateTimeService : IDateTimeService
{
    public DateTime Now => DateTime.Now;
    public DateTime UtcNow => DateTime.UtcNow;
}

/// <summary>
/// Current user service implementation - reads from HTTP context
/// </summary>
public class CurrentUserService : ICurrentUserService
{
    private readonly Microsoft.AspNetCore.Http.IHttpContextAccessor _httpContextAccessor;

    public CurrentUserService(Microsoft.AspNetCore.Http.IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public Guid? UserId
    {
        get
        {
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            return string.IsNullOrEmpty(userId) ? null : Guid.Parse(userId);
        }
    }

    public Guid? CompanyId
    {
        get
        {
            var companyId = _httpContextAccessor.HttpContext?.User?.FindFirst("CompanyId")?.Value;
            return string.IsNullOrEmpty(companyId) ? null : Guid.Parse(companyId);
        }
    }

    public string? Email => _httpContextAccessor.HttpContext?.User?.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;

    public IEnumerable<string> Roles => _httpContextAccessor.HttpContext?.User?.FindAll(System.Security.Claims.ClaimTypes.Role)?.Select(c => c.Value) ?? Enumerable.Empty<string>();

    public IEnumerable<string> Permissions => _httpContextAccessor.HttpContext?.User?.FindAll("Permission")?.Select(c => c.Value) ?? Enumerable.Empty<string>();

    public bool IsAuthenticated => _httpContextAccessor.HttpContext?.User?.Identity?.IsAuthenticated ?? false;
}

/// <summary>
/// PromptPay QR Code generation service
/// </summary>
public class PromptPayService : IPromptPayService
{
    private readonly Microsoft.Extensions.Configuration.IConfiguration _configuration;

    public PromptPayService(Microsoft.Extensions.Configuration.IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public Task<string> GenerateQRCodeAsync(decimal amount, string referenceNo)
    {
        var promptPayNumber = _configuration["PromptPay:Number"] ?? "0957341170";
        
        // Generate PromptPay payload according to EMVCo standard
        var payload = GeneratePromptPayPayload(promptPayNumber, amount, referenceNo);
        
        // Generate QR code image as Base64
        var qrCodeBase64 = GenerateQRCodeImage(payload);
        
        return Task.FromResult(qrCodeBase64);
    }

    public Task<bool> VerifyPaymentAsync(string referenceNo, decimal expectedAmount)
    {
        // In production, this would connect to a payment verification API
        // For demo purposes, return true
        return Task.FromResult(true);
    }

    private string GeneratePromptPayPayload(string phoneNumber, decimal amount, string referenceNo)
    {
        // PromptPay EMVCo QR Code standard
        // This is a simplified implementation - in production use a proper library
        
        var payload = new System.Text.StringBuilder();
        
        // Payload Format Indicator
        payload.Append("000201");
        
        // Point of Initiation Method (12 = Dynamic QR)
        payload.Append("010212");
        
        // Merchant Account Information (ID 29 for PromptPay)
        var merchantInfo = $"0016A000000677010111011300660{phoneNumber}";
        payload.Append($"29{merchantInfo.Length:D2}{merchantInfo}");
        
        // Transaction Currency (764 = THB)
        payload.Append("5303764");
        
        // Transaction Amount
        var amountStr = amount.ToString("F2");
        payload.Append($"54{amountStr.Length:D2}{amountStr}");
        
        // Country Code
        payload.Append("5802TH");
        
        // Reference Number
        if (!string.IsNullOrEmpty(referenceNo))
        {
            payload.Append($"62{(4 + referenceNo.Length):D2}05{referenceNo.Length:D2}{referenceNo}");
        }
        
        // CRC placeholder
        payload.Append("6304");
        
        // Calculate CRC16
        var crc = CalculateCRC16(payload.ToString());
        payload.Append(crc.ToString("X4"));
        
        return payload.ToString();
    }

    private string GenerateQRCodeImage(string payload)
    {
        // In production, use a QR code library like QRCoder
        // For now, return a placeholder that indicates the payload
        // The actual QR generation would use:
        // using QRCoder;
        // var qrGenerator = new QRCodeGenerator();
        // var qrCodeData = qrGenerator.CreateQrCode(payload, QRCodeGenerator.ECCLevel.M);
        // var qrCode = new PngByteQRCode(qrCodeData);
        // return Convert.ToBase64String(qrCode.GetGraphic(10));
        
        return $"data:image/png;base64,PLACEHOLDER_QR_FOR_{payload.Substring(0, Math.Min(20, payload.Length))}";
    }

    private ushort CalculateCRC16(string data)
    {
        ushort crc = 0xFFFF;
        var bytes = System.Text.Encoding.ASCII.GetBytes(data);
        
        foreach (var b in bytes)
        {
            crc ^= (ushort)(b << 8);
            for (int i = 0; i < 8; i++)
            {
                if ((crc & 0x8000) != 0)
                    crc = (ushort)((crc << 1) ^ 0x1021);
                else
                    crc <<= 1;
            }
        }
        
        return crc;
    }
}

/// <summary>
/// Email service implementation (placeholder)
/// </summary>
public class EmailService : IEmailService
{
    private readonly Microsoft.Extensions.Configuration.IConfiguration _configuration;
    private readonly Microsoft.Extensions.Logging.ILogger<EmailService> _logger;

    public EmailService(
        Microsoft.Extensions.Configuration.IConfiguration configuration,
        Microsoft.Extensions.Logging.ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public Task SendEmailAsync(string to, string subject, string body)
    {
        // TODO: Implement actual email sending (SendGrid, SMTP, etc.)
        _logger.LogInformation("Sending email to {To} with subject: {Subject}", to, subject);
        return Task.CompletedTask;
    }

    public Task SendEmailAsync(string to, string subject, string templateName, object model)
    {
        _logger.LogInformation("Sending template email {Template} to {To}", templateName, to);
        return Task.CompletedTask;
    }

    public Task SendWelcomeEmailAsync(string to, string username)
    {
        return SendEmailAsync(to, "Welcome to ERP System", $"Welcome {username}!");
    }

    public Task SendPasswordResetEmailAsync(string to, string resetToken)
    {
        return SendEmailAsync(to, "Password Reset Request", $"Your reset token: {resetToken}");
    }

    public Task SendSubscriptionExpiryReminderAsync(string to, string companyName, DateTime expiryDate)
    {
        return SendEmailAsync(to, "Subscription Expiry Reminder", 
            $"Dear {companyName}, your subscription will expire on {expiryDate:yyyy-MM-dd}");
    }

    public Task SendPaymentConfirmationAsync(string to, string transactionId, decimal amount)
    {
        return SendEmailAsync(to, "Payment Confirmation", 
            $"Payment of {amount:N2} THB confirmed. Transaction ID: {transactionId}");
    }
}

/// <summary>
/// File storage service implementation (local storage)
/// </summary>
public class FileStorageService : IFileStorageService
{
    private readonly string _basePath;
    private readonly Microsoft.Extensions.Logging.ILogger<FileStorageService> _logger;

    public FileStorageService(
        Microsoft.Extensions.Configuration.IConfiguration configuration,
        Microsoft.Extensions.Logging.ILogger<FileStorageService> logger)
    {
        _basePath = configuration["FileStorage:BasePath"] ?? "uploads";
        _logger = logger;
        
        // Ensure base directory exists
        if (!System.IO.Directory.Exists(_basePath))
        {
            System.IO.Directory.CreateDirectory(_basePath);
        }
    }

    public async Task<string> UploadFileAsync(System.IO.Stream fileStream, string fileName, string contentType, string folder)
    {
        var folderPath = System.IO.Path.Combine(_basePath, folder);
        if (!System.IO.Directory.Exists(folderPath))
        {
            System.IO.Directory.CreateDirectory(folderPath);
        }

        var uniqueFileName = $"{Guid.NewGuid()}_{fileName}";
        var filePath = System.IO.Path.Combine(folderPath, uniqueFileName);

        using var fileStreamOutput = new System.IO.FileStream(filePath, System.IO.FileMode.Create);
        await fileStream.CopyToAsync(fileStreamOutput);

        _logger.LogInformation("File uploaded: {FilePath}", filePath);
        return System.IO.Path.Combine(folder, uniqueFileName).Replace("\\", "/");
    }

    public async Task<System.IO.Stream> DownloadFileAsync(string filePath)
    {
        var fullPath = System.IO.Path.Combine(_basePath, filePath);
        if (!System.IO.File.Exists(fullPath))
        {
            throw new System.IO.FileNotFoundException("File not found", filePath);
        }

        var memoryStream = new System.IO.MemoryStream();
        using var fileStream = new System.IO.FileStream(fullPath, System.IO.FileMode.Open, System.IO.FileAccess.Read);
        await fileStream.CopyToAsync(memoryStream);
        memoryStream.Position = 0;
        return memoryStream;
    }

    public Task DeleteFileAsync(string filePath)
    {
        var fullPath = System.IO.Path.Combine(_basePath, filePath);
        if (System.IO.File.Exists(fullPath))
        {
            System.IO.File.Delete(fullPath);
            _logger.LogInformation("File deleted: {FilePath}", fullPath);
        }
        return Task.CompletedTask;
    }

    public Task<bool> FileExistsAsync(string filePath)
    {
        var fullPath = System.IO.Path.Combine(_basePath, filePath);
        return Task.FromResult(System.IO.File.Exists(fullPath));
    }

    public string GetFileUrl(string filePath)
    {
        return $"/files/{filePath}";
    }
}

/// <summary>
/// In-memory cache service implementation
/// </summary>
public class CacheService : ICacheService
{
    private readonly Microsoft.Extensions.Caching.Memory.IMemoryCache _cache;

    public CacheService(Microsoft.Extensions.Caching.Memory.IMemoryCache cache)
    {
        _cache = cache;
    }

    public Task<T?> GetAsync<T>(string key)
    {
        _cache.TryGetValue(key, out T? value);
        return Task.FromResult(value);
    }

    public Task SetAsync<T>(string key, T value, TimeSpan? expiration = null)
    {
        var options = new Microsoft.Extensions.Caching.Memory.MemoryCacheEntryOptions();
        if (expiration.HasValue)
        {
            options.AbsoluteExpirationRelativeToNow = expiration;
        }
        _cache.Set(key, value, options);
        return Task.CompletedTask;
    }

    public Task RemoveAsync(string key)
    {
        _cache.Remove(key);
        return Task.CompletedTask;
    }

    public Task<bool> ExistsAsync(string key)
    {
        return Task.FromResult(_cache.TryGetValue(key, out _));
    }
}
