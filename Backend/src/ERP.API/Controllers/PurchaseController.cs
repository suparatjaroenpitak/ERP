using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ERP.Application.DTOs.Purchase;
using ERP.Application.Interfaces;
using ERP.Domain.Common;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PurchaseController : ControllerBase
{
    private readonly IPurchaseService _purchaseService;
    private readonly ICurrentUserService _currentUserService;

    public PurchaseController(IPurchaseService purchaseService, ICurrentUserService currentUserService)
    {
        _purchaseService = purchaseService;
        _currentUserService = currentUserService;
    }

    #region Suppliers

    [HttpGet("suppliers")]
    [Authorize(Policy = "Purchase.View")]
    public async Task<ActionResult<PagedResult<SupplierDto>>> GetSuppliers(
        [FromQuery] string? search,
        [FromQuery] string? supplierType,
        [FromQuery] bool? isActive,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _purchaseService.GetSuppliersAsync(tenantId, search, supplierType, isActive, page, pageSize);
        return Ok(result);
    }

    [HttpGet("suppliers/{id}")]
    [Authorize(Policy = "Purchase.View")]
    public async Task<ActionResult<SupplierDto>> GetSupplier(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var supplier = await _purchaseService.GetSupplierByIdAsync(tenantId, id);
        
        if (supplier == null)
            return NotFound();
            
        return Ok(supplier);
    }

    [HttpPost("suppliers")]
    [Authorize(Policy = "Purchase.Create")]
    public async Task<ActionResult<SupplierDto>> CreateSupplier([FromBody] CreateSupplierDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var supplier = await _purchaseService.CreateSupplierAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetSupplier), new { id = supplier.Id }, supplier);
    }

    [HttpPut("suppliers/{id}")]
    [Authorize(Policy = "Purchase.Edit")]
    public async Task<ActionResult<SupplierDto>> UpdateSupplier(Guid id, [FromBody] UpdateSupplierDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var supplier = await _purchaseService.UpdateSupplierAsync(tenantId, userId, id, dto);
        
        if (supplier == null)
            return NotFound();
            
        return Ok(supplier);
    }

    [HttpDelete("suppliers/{id}")]
    [Authorize(Policy = "Purchase.Delete")]
    public async Task<ActionResult> DeleteSupplier(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _purchaseService.DeleteSupplierAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Purchase Orders

    [HttpGet("orders")]
    [Authorize(Policy = "Purchase.View")]
    public async Task<ActionResult<PagedResult<PurchaseOrderDto>>> GetPurchaseOrders(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] Guid? supplierId,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _purchaseService.GetPurchaseOrdersAsync(tenantId, search, status, supplierId, fromDate, toDate, page, pageSize);
        return Ok(result);
    }

    [HttpGet("orders/{id}")]
    [Authorize(Policy = "Purchase.View")]
    public async Task<ActionResult<PurchaseOrderDto>> GetPurchaseOrder(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var order = await _purchaseService.GetPurchaseOrderByIdAsync(tenantId, id);
        
        if (order == null)
            return NotFound();
            
        return Ok(order);
    }

    [HttpPost("orders")]
    [Authorize(Policy = "Purchase.Create")]
    public async Task<ActionResult<PurchaseOrderDto>> CreatePurchaseOrder([FromBody] CreatePurchaseOrderDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var order = await _purchaseService.CreatePurchaseOrderAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetPurchaseOrder), new { id = order.Id }, order);
    }

    [HttpPut("orders/{id}")]
    [Authorize(Policy = "Purchase.Edit")]
    public async Task<ActionResult<PurchaseOrderDto>> UpdatePurchaseOrder(Guid id, [FromBody] UpdatePurchaseOrderDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var order = await _purchaseService.UpdatePurchaseOrderAsync(tenantId, userId, id, dto);
        
        if (order == null)
            return NotFound();
            
        return Ok(order);
    }

    [HttpPost("orders/{id}/approve")]
    [Authorize(Policy = "Purchase.Approve")]
    public async Task<ActionResult<PurchaseOrderDto>> ApprovePurchaseOrder(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var order = await _purchaseService.ApprovePurchaseOrderAsync(tenantId, userId, id);
        
        if (order == null)
            return NotFound();
            
        return Ok(order);
    }

    [HttpPost("orders/{id}/cancel")]
    [Authorize(Policy = "Purchase.Edit")]
    public async Task<ActionResult<PurchaseOrderDto>> CancelPurchaseOrder(Guid id, [FromBody] CancelReasonDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var order = await _purchaseService.CancelPurchaseOrderAsync(tenantId, userId, id, dto.Reason);
        
        if (order == null)
            return NotFound();
            
        return Ok(order);
    }

    [HttpDelete("orders/{id}")]
    [Authorize(Policy = "Purchase.Delete")]
    public async Task<ActionResult> DeletePurchaseOrder(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _purchaseService.DeletePurchaseOrderAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Goods Receipts

    [HttpGet("receipts")]
    [Authorize(Policy = "Purchase.View")]
    public async Task<ActionResult<PagedResult<GoodsReceiptDto>>> GetGoodsReceipts(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] Guid? supplierId,
        [FromQuery] Guid? purchaseOrderId,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _purchaseService.GetGoodsReceiptsAsync(tenantId, search, status, supplierId, purchaseOrderId, fromDate, toDate, page, pageSize);
        return Ok(result);
    }

    [HttpGet("receipts/{id}")]
    [Authorize(Policy = "Purchase.View")]
    public async Task<ActionResult<GoodsReceiptDto>> GetGoodsReceipt(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var receipt = await _purchaseService.GetGoodsReceiptByIdAsync(tenantId, id);
        
        if (receipt == null)
            return NotFound();
            
        return Ok(receipt);
    }

    [HttpPost("receipts")]
    [Authorize(Policy = "Purchase.Create")]
    public async Task<ActionResult<GoodsReceiptDto>> CreateGoodsReceipt([FromBody] CreateGoodsReceiptDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var receipt = await _purchaseService.CreateGoodsReceiptAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetGoodsReceipt), new { id = receipt.Id }, receipt);
    }

    [HttpPut("receipts/{id}")]
    [Authorize(Policy = "Purchase.Edit")]
    public async Task<ActionResult<GoodsReceiptDto>> UpdateGoodsReceipt(Guid id, [FromBody] UpdateGoodsReceiptDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var receipt = await _purchaseService.UpdateGoodsReceiptAsync(tenantId, userId, id, dto);
        
        if (receipt == null)
            return NotFound();
            
        return Ok(receipt);
    }

    [HttpPost("receipts/{id}/complete")]
    [Authorize(Policy = "Purchase.Edit")]
    public async Task<ActionResult<GoodsReceiptDto>> CompleteGoodsReceipt(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var receipt = await _purchaseService.CompleteGoodsReceiptAsync(tenantId, userId, id);
        
        if (receipt == null)
            return NotFound();
            
        return Ok(receipt);
    }

    [HttpDelete("receipts/{id}")]
    [Authorize(Policy = "Purchase.Delete")]
    public async Task<ActionResult> DeleteGoodsReceipt(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _purchaseService.DeleteGoodsReceiptAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion
}

// DTOs
namespace ERP.Application.DTOs.Purchase
{
    public record SupplierDto
    {
        public Guid Id { get; init; }
        public string SupplierCode { get; init; } = string.Empty;
        public string SupplierType { get; init; } = string.Empty;
        public string CompanyName { get; init; } = string.Empty;
        public string? CompanyNameTh { get; init; }
        public string? TaxId { get; init; }
        public string ContactPerson { get; init; } = string.Empty;
        public string Email { get; init; } = string.Empty;
        public string Phone { get; init; } = string.Empty;
        public string? Address { get; init; }
        public string? City { get; init; }
        public string? Country { get; init; }
        public string Currency { get; init; } = "THB";
        public string? PaymentTerms { get; init; }
        public decimal CreditLimit { get; init; }
        public int LeadTimeDays { get; init; }
        public int? Rating { get; init; }
        public bool IsActive { get; init; }
        public bool IsPreferred { get; init; }
        public DateTime CreatedAt { get; init; }
    }

    public record CreateSupplierDto
    {
        public string SupplierCode { get; init; } = string.Empty;
        public string SupplierType { get; init; } = string.Empty;
        public string CompanyName { get; init; } = string.Empty;
        public string? CompanyNameTh { get; init; }
        public string? TaxId { get; init; }
        public string ContactPerson { get; init; } = string.Empty;
        public string Email { get; init; } = string.Empty;
        public string Phone { get; init; } = string.Empty;
        public string? Address { get; init; }
        public string? City { get; init; }
        public string? Country { get; init; }
        public string Currency { get; init; } = "THB";
        public string? PaymentTerms { get; init; }
        public decimal CreditLimit { get; init; }
        public int LeadTimeDays { get; init; }
    }

    public record UpdateSupplierDto : CreateSupplierDto
    {
        public bool IsActive { get; init; }
        public bool IsPreferred { get; init; }
        public int? Rating { get; init; }
    }

    public record PurchaseOrderDto
    {
        public Guid Id { get; init; }
        public string PONumber { get; init; } = string.Empty;
        public Guid SupplierId { get; init; }
        public string SupplierName { get; init; } = string.Empty;
        public DateTime OrderDate { get; init; }
        public DateTime ExpectedDeliveryDate { get; init; }
        public string Status { get; init; } = string.Empty;
        public string Priority { get; init; } = string.Empty;
        public string Currency { get; init; } = "THB";
        public decimal SubTotal { get; init; }
        public decimal TaxAmount { get; init; }
        public decimal TotalAmount { get; init; }
        public string? PaymentTerms { get; init; }
        public List<PurchaseOrderLineDto> Lines { get; init; } = new();
        public DateTime CreatedAt { get; init; }
    }

    public record PurchaseOrderLineDto
    {
        public Guid Id { get; init; }
        public Guid ItemId { get; init; }
        public string ItemCode { get; init; } = string.Empty;
        public string ItemName { get; init; } = string.Empty;
        public decimal Quantity { get; init; }
        public string Unit { get; init; } = string.Empty;
        public decimal UnitPrice { get; init; }
        public decimal DiscountPercent { get; init; }
        public decimal TaxRate { get; init; }
        public decimal LineTotal { get; init; }
    }

    public record CreatePurchaseOrderDto
    {
        public string PONumber { get; init; } = string.Empty;
        public Guid SupplierId { get; init; }
        public DateTime OrderDate { get; init; }
        public DateTime ExpectedDeliveryDate { get; init; }
        public string Priority { get; init; } = "normal";
        public string Currency { get; init; } = "THB";
        public decimal ExchangeRate { get; init; } = 1;
        public string? PaymentTerms { get; init; }
        public string? ShippingMethod { get; init; }
        public decimal ShippingCost { get; init; }
        public Guid? WarehouseId { get; init; }
        public string? Notes { get; init; }
        public List<CreatePurchaseOrderLineDto> Lines { get; init; } = new();
    }

    public record CreatePurchaseOrderLineDto
    {
        public Guid ItemId { get; init; }
        public decimal Quantity { get; init; }
        public string Unit { get; init; } = string.Empty;
        public decimal UnitPrice { get; init; }
        public decimal DiscountPercent { get; init; }
        public decimal TaxRate { get; init; } = 7;
    }

    public record UpdatePurchaseOrderDto : CreatePurchaseOrderDto;

    public record GoodsReceiptDto
    {
        public Guid Id { get; init; }
        public string ReceiptNumber { get; init; } = string.Empty;
        public string ReceiptType { get; init; } = string.Empty;
        public DateTime ReceiptDate { get; init; }
        public Guid? PurchaseOrderId { get; init; }
        public string? PONumber { get; init; }
        public Guid? SupplierId { get; init; }
        public string? SupplierName { get; init; }
        public Guid WarehouseId { get; init; }
        public string WarehouseName { get; init; } = string.Empty;
        public string Status { get; init; } = string.Empty;
        public string ReceivedBy { get; init; } = string.Empty;
        public bool InspectionRequired { get; init; }
        public string? InspectionStatus { get; init; }
        public List<GoodsReceiptLineDto> Lines { get; init; } = new();
        public DateTime CreatedAt { get; init; }
    }

    public record GoodsReceiptLineDto
    {
        public Guid Id { get; init; }
        public Guid ItemId { get; init; }
        public string ItemCode { get; init; } = string.Empty;
        public string ItemName { get; init; } = string.Empty;
        public decimal ReceivedQuantity { get; init; }
        public decimal AcceptedQuantity { get; init; }
        public decimal RejectedQuantity { get; init; }
        public string Unit { get; init; } = string.Empty;
    }

    public record CreateGoodsReceiptDto
    {
        public string ReceiptNumber { get; init; } = string.Empty;
        public string ReceiptType { get; init; } = "purchase_order";
        public DateTime ReceiptDate { get; init; }
        public Guid? PurchaseOrderId { get; init; }
        public Guid? SupplierId { get; init; }
        public Guid WarehouseId { get; init; }
        public string ReceivedBy { get; init; } = string.Empty;
        public bool InspectionRequired { get; init; } = true;
        public string? DeliveryNoteNumber { get; init; }
        public string? CarrierName { get; init; }
        public string? Remarks { get; init; }
        public List<CreateGoodsReceiptLineDto> Lines { get; init; } = new();
    }

    public record CreateGoodsReceiptLineDto
    {
        public Guid ItemId { get; init; }
        public decimal ReceivedQuantity { get; init; }
        public string Unit { get; init; } = string.Empty;
        public string? BatchNumber { get; init; }
        public string? LotNumber { get; init; }
        public DateTime? ExpiryDate { get; init; }
    }

    public record UpdateGoodsReceiptDto : CreateGoodsReceiptDto;

    public record CancelReasonDto
    {
        public string Reason { get; init; } = string.Empty;
    }
}
