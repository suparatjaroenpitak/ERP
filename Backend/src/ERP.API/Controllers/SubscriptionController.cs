using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ERP.Application.DTOs.Common;
using ERP.Application.DTOs.Subscription;
using ERP.Application.Interfaces;
using ERP.API.Attributes;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SubscriptionController : ControllerBase
{
    private readonly ISubscriptionService _subscriptionService;
    private readonly ILogger<SubscriptionController> _logger;

    public SubscriptionController(ISubscriptionService subscriptionService, ILogger<SubscriptionController> logger)
    {
        _subscriptionService = subscriptionService;
        _logger = logger;
    }

    /// <summary>
    /// Get current subscription status for the company
    /// </summary>
    [HttpGet("status")]
    public async Task<ActionResult<ApiResponse<SubscriptionStatusResponse>>> GetSubscriptionStatus()
    {
        try
        {
            var companyId = GetCompanyIdFromToken();
            if (companyId == null)
                return BadRequest(ApiResponse<SubscriptionStatusResponse>.Error("Company not found"));

            var result = await _subscriptionService.GetSubscriptionStatusAsync(companyId.Value);
            return Ok(ApiResponse<SubscriptionStatusResponse>.Ok(result));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting subscription status");
            return StatusCode(500, ApiResponse<SubscriptionStatusResponse>.Error("An error occurred", 500));
        }
    }

    /// <summary>
    /// Get subscription details
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<SubscriptionDto>>> GetSubscription()
    {
        try
        {
            var companyId = GetCompanyIdFromToken();
            if (companyId == null)
                return BadRequest(ApiResponse<SubscriptionDto>.Error("Company not found"));

            var result = await _subscriptionService.GetCurrentSubscriptionAsync(companyId.Value);
            if (result == null)
                return NotFound(ApiResponse<SubscriptionDto>.Error("No subscription found", 404));
                
            return Ok(ApiResponse<SubscriptionDto>.Ok(result));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting subscription");
            return StatusCode(500, ApiResponse<SubscriptionDto>.Error("An error occurred", 500));
        }
    }

    /// <summary>
    /// Get available subscription plans
    /// </summary>
    [HttpGet("plans")]
    [AllowAnonymous]
    public ActionResult<ApiResponse<List<SubscriptionPlanDto>>> GetPlans()
    {
        var plans = new List<SubscriptionPlanDto>
        {
            new SubscriptionPlanDto
            {
                Name = "Enterprise ERP",
                Description = "ระบบ ERP สำหรับโรงงานขนาดกลาง-ใหญ่ ครบทุกฟังก์ชัน",
                PricePerMonth = 1500,
                Currency = "THB",
                MaxUsers = 50,
                MaxStorageGB = 10,
                TrialDays = 14,
                Features = new List<string>
                {
                    "จัดการการขาย (Quotation, SO, Delivery, Invoice)",
                    "จัดการการจัดซื้อ (PR, PO, GR)",
                    "จัดการคลังสินค้า (Multi-warehouse, Stock Card)",
                    "จัดการการผลิต (BOM, Production Order, MRP)",
                    "ตรวจสอบคุณภาพ (QC)",
                    "ซ่อมบำรุงเครื่องจักร (Maintenance)",
                    "จัดการบุคคล (HR, Time Attendance)",
                    "บัญชี (Chart of Accounts, GL, Reports)",
                    "Dashboard & Reports",
                    "Multi-language (TH/EN)",
                    "Dark/Light Mode",
                    "ผู้ใช้งานได้สูงสุด 50 คน",
                    "พื้นที่จัดเก็บ 10 GB"
                }
            }
        };

        return Ok(ApiResponse<List<SubscriptionPlanDto>>.Ok(plans));
    }

    /// <summary>
    /// Create a new subscription (admin only for new company)
    /// </summary>
    [HttpPost]
    [RequirePermission("subscription.manage")]
    public async Task<ActionResult<ApiResponse<SubscriptionDto>>> CreateSubscription([FromBody] CreateSubscriptionRequest request)
    {
        try
        {
            var result = await _subscriptionService.CreateSubscriptionAsync(request);
            return Ok(ApiResponse<SubscriptionDto>.Created(result, "Subscription created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<SubscriptionDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Generate PromptPay QR code for payment
    /// </summary>
    [HttpPost("promptpay-qr")]
    public async Task<ActionResult<ApiResponse<PromptPayQRResponse>>> GeneratePromptPayQR([FromBody] PromptPayQRRequest request)
    {
        try
        {
            var result = await _subscriptionService.GeneratePromptPayQRAsync(request);
            return Ok(ApiResponse<PromptPayQRResponse>.Ok(result));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating PromptPay QR");
            return StatusCode(500, ApiResponse<PromptPayQRResponse>.Error("An error occurred", 500));
        }
    }

    /// <summary>
    /// Submit payment for subscription
    /// </summary>
    [HttpPost("payments")]
    public async Task<ActionResult<ApiResponse<PaymentDto>>> SubmitPayment([FromBody] CreatePaymentRequest request)
    {
        try
        {
            var result = await _subscriptionService.SubmitPaymentAsync(request);
            return Ok(ApiResponse<PaymentDto>.Created(result, "Payment submitted successfully. Please wait for verification."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<PaymentDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Upload payment slip
    /// </summary>
    [HttpPost("payments/{paymentId}/slip")]
    public async Task<ActionResult<ApiResponse<PaymentDto>>> UploadPaymentSlip(Guid paymentId, IFormFile file)
    {
        try
        {
            if (file == null || file.Length == 0)
                return BadRequest(ApiResponse<PaymentDto>.Error("No file uploaded"));

            var result = await _subscriptionService.UploadPaymentSlipAsync(paymentId, file);
            return Ok(ApiResponse<PaymentDto>.Ok(result, "Slip uploaded successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<PaymentDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Get payment history
    /// </summary>
    [HttpGet("payments")]
    public async Task<ActionResult<ApiResponse<PagedResult<PaymentDto>>>> GetPayments([FromQuery] PaginationParams pagination)
    {
        try
        {
            var companyId = GetCompanyIdFromToken();
            if (companyId == null)
                return BadRequest(ApiResponse<PagedResult<PaymentDto>>.Error("Company not found"));

            var result = await _subscriptionService.GetPaymentsAsync(companyId.Value, pagination);
            return Ok(ApiResponse<PagedResult<PaymentDto>>.Ok(result));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting payments");
            return StatusCode(500, ApiResponse<PagedResult<PaymentDto>>.Error("An error occurred", 500));
        }
    }

    /// <summary>
    /// Get invoices
    /// </summary>
    [HttpGet("invoices")]
    public async Task<ActionResult<ApiResponse<PagedResult<SubscriptionInvoiceDto>>>> GetInvoices([FromQuery] PaginationParams pagination)
    {
        try
        {
            var companyId = GetCompanyIdFromToken();
            if (companyId == null)
                return BadRequest(ApiResponse<PagedResult<SubscriptionInvoiceDto>>.Error("Company not found"));

            var result = await _subscriptionService.GetInvoicesAsync(companyId.Value, pagination);
            return Ok(ApiResponse<PagedResult<SubscriptionInvoiceDto>>.Ok(result));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting invoices");
            return StatusCode(500, ApiResponse<PagedResult<SubscriptionInvoiceDto>>.Error("An error occurred", 500));
        }
    }

    #region Admin Endpoints

    /// <summary>
    /// [Admin] Get all payments pending verification
    /// </summary>
    [HttpGet("admin/pending-payments")]
    [RequirePermission("admin.subscription.manage")]
    public async Task<ActionResult<ApiResponse<PagedResult<PaymentDto>>>> GetPendingPayments([FromQuery] PaginationParams pagination)
    {
        var result = await _subscriptionService.GetPendingPaymentsAsync(pagination);
        return Ok(ApiResponse<PagedResult<PaymentDto>>.Ok(result));
    }

    /// <summary>
    /// [Admin] Verify payment
    /// </summary>
    [HttpPost("admin/verify-payment")]
    [RequirePermission("admin.subscription.manage")]
    public async Task<ActionResult<ApiResponse<PaymentDto>>> VerifyPayment([FromBody] VerifyPaymentRequest request)
    {
        try
        {
            var adminId = GetUserIdFromToken();
            var result = await _subscriptionService.VerifyPaymentAsync(request, adminId);
            return Ok(ApiResponse<PaymentDto>.Ok(result, 
                request.IsApproved ? "Payment approved successfully" : "Payment rejected"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<PaymentDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// [Admin] Get all subscriptions
    /// </summary>
    [HttpGet("admin/subscriptions")]
    [RequirePermission("admin.subscription.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<SubscriptionDto>>>> GetAllSubscriptions([FromQuery] FilterParams filter)
    {
        var result = await _subscriptionService.GetAllSubscriptionsAsync(filter);
        return Ok(ApiResponse<PagedResult<SubscriptionDto>>.Ok(result));
    }

    #endregion

    private Guid? GetCompanyIdFromToken()
    {
        var companyIdClaim = User.FindFirst("companyId")?.Value;
        return string.IsNullOrEmpty(companyIdClaim) ? null : Guid.Parse(companyIdClaim);
    }

    private Guid GetUserIdFromToken()
    {
        var userIdClaim = User.FindFirst("userId")?.Value;
        return Guid.Parse(userIdClaim!);
    }
}
