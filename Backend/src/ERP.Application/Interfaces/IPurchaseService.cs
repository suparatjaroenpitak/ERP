using ERP.Application.DTOs.Common;

namespace ERP.Application.Interfaces;

public interface IPurchaseService
{
    // Suppliers
    Task<ApiResponse<SupplierDto>> GetSupplierByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<SupplierListDto>>> GetSuppliersAsync(SupplierFilterDto filter);
    Task<ApiResponse<SupplierDto>> CreateSupplierAsync(CreateSupplierDto dto);
    Task<ApiResponse<SupplierDto>> UpdateSupplierAsync(Guid id, UpdateSupplierDto dto);
    Task<ApiResponse<bool>> DeleteSupplierAsync(Guid id);
    
    // Purchase Requisitions (PR)
    Task<ApiResponse<PurchaseRequisitionDto>> GetPRByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<PRListDto>>> GetPRsAsync(PRFilterDto filter);
    Task<ApiResponse<PurchaseRequisitionDto>> CreatePRAsync(CreatePRDto dto);
    Task<ApiResponse<PurchaseRequisitionDto>> UpdatePRAsync(Guid id, UpdatePRDto dto);
    Task<ApiResponse<bool>> DeletePRAsync(Guid id);
    Task<ApiResponse<bool>> ApprovePRAsync(Guid id);
    Task<ApiResponse<bool>> RejectPRAsync(Guid id, string reason);
    
    // Purchase Orders (PO)
    Task<ApiResponse<PurchaseOrderDto>> GetPOByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<POListDto>>> GetPOsAsync(POFilterDto filter);
    Task<ApiResponse<PurchaseOrderDto>> CreatePOAsync(CreatePODto dto);
    Task<ApiResponse<PurchaseOrderDto>> CreatePOFromPRAsync(Guid prId);
    Task<ApiResponse<PurchaseOrderDto>> UpdatePOAsync(Guid id, UpdatePODto dto);
    Task<ApiResponse<bool>> DeletePOAsync(Guid id);
    Task<ApiResponse<bool>> ApprovePOAsync(Guid id);
    Task<ApiResponse<bool>> SendPOToSupplierAsync(Guid id);
    Task<ApiResponse<bool>> CancelPOAsync(Guid id, string reason);
    
    // Goods Receipt (GR)
    Task<ApiResponse<GoodsReceiptDto>> GetGRByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<GRListDto>>> GetGRsAsync(GRFilterDto filter);
    Task<ApiResponse<GoodsReceiptDto>> CreateGRAsync(CreateGRDto dto);
    Task<ApiResponse<GoodsReceiptDto>> CreateGRFromPOAsync(Guid poId);
    Task<ApiResponse<bool>> ConfirmGRAsync(Guid id);
    Task<ApiResponse<bool>> CancelGRAsync(Guid id, string reason);
    
    // Purchase Invoice
    Task<ApiResponse<PurchaseInvoiceDto>> GetPurchaseInvoiceByIdAsync(Guid id);
    Task<ApiResponse<PagedResult<PurchaseInvoiceListDto>>> GetPurchaseInvoicesAsync(PurchaseInvoiceFilterDto filter);
    Task<ApiResponse<PurchaseInvoiceDto>> CreatePurchaseInvoiceAsync(CreatePurchaseInvoiceDto dto);
    Task<ApiResponse<PurchaseInvoiceDto>> CreatePurchaseInvoiceFromGRAsync(Guid grId);
    Task<ApiResponse<bool>> ApprovePurchaseInvoiceAsync(Guid id);
}

// Supplier DTOs
public class SupplierDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? TaxId { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? ContactPerson { get; set; }
    public int PaymentTermDays { get; set; }
    public decimal CreditLimit { get; set; }
    public bool IsActive { get; set; }
}

public class SupplierListDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public bool IsActive { get; set; }
}

public class SupplierFilterDto
{
    public string? SearchTerm { get; set; }
    public bool? IsActive { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateSupplierDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? TaxId { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? ContactPerson { get; set; }
    public int PaymentTermDays { get; set; } = 30;
    public decimal CreditLimit { get; set; }
}

public class UpdateSupplierDto : CreateSupplierDto
{
    public bool IsActive { get; set; } = true;
}

// Purchase Requisition DTOs
public class PurchaseRequisitionDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime RequestDate { get; set; }
    public DateTime RequiredDate { get; set; }
    public string RequestedBy { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public List<PRLineDto> Lines { get; set; } = new();
    public decimal TotalAmount { get; set; }
}

public class PRLineDto
{
    public Guid Id { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string Unit { get; set; } = string.Empty;
    public decimal EstimatedPrice { get; set; }
    public decimal TotalAmount { get; set; }
    public string? Notes { get; set; }
}

public class PRListDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime RequestDate { get; set; }
    public string RequestedBy { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
}

public class PRFilterDto
{
    public string? SearchTerm { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreatePRDto
{
    public DateTime RequiredDate { get; set; }
    public string? Department { get; set; }
    public string? Notes { get; set; }
    public List<CreatePRLineDto> Lines { get; set; } = new();
}

public class CreatePRLineDto
{
    public Guid ItemId { get; set; }
    public decimal Quantity { get; set; }
    public decimal EstimatedPrice { get; set; }
    public string? Notes { get; set; }
}

public class UpdatePRDto : CreatePRDto
{
}

// Purchase Order DTOs
public class PurchaseOrderDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public DateTime ExpectedDeliveryDate { get; set; }
    public Guid SupplierId { get; set; }
    public string SupplierName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal SubTotal { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string? Notes { get; set; }
    public List<POLineDto> Lines { get; set; } = new();
}

public class POLineDto
{
    public Guid Id { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public string Unit { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal TotalAmount { get; set; }
}

public class POListDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public string SupplierName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
}

public class POFilterDto
{
    public string? SearchTerm { get; set; }
    public Guid? SupplierId { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreatePODto
{
    public Guid SupplierId { get; set; }
    public DateTime ExpectedDeliveryDate { get; set; }
    public string? Notes { get; set; }
    public List<CreatePOLineDto> Lines { get; set; } = new();
}

public class CreatePOLineDto
{
    public Guid ItemId { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
}

public class UpdatePODto : CreatePODto
{
}

// Goods Receipt DTOs
public class GoodsReceiptDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime ReceiptDate { get; set; }
    public Guid PurchaseOrderId { get; set; }
    public string PurchaseOrderNo { get; set; } = string.Empty;
    public string SupplierName { get; set; } = string.Empty;
    public Guid WarehouseId { get; set; }
    public string WarehouseName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public List<GRLineDto> Lines { get; set; } = new();
}

public class GRLineDto
{
    public Guid Id { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal OrderedQuantity { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public string Unit { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
}

public class GRListDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime ReceiptDate { get; set; }
    public string PurchaseOrderNo { get; set; } = string.Empty;
    public string SupplierName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
}

public class GRFilterDto
{
    public string? SearchTerm { get; set; }
    public Guid? SupplierId { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreateGRDto
{
    public Guid PurchaseOrderId { get; set; }
    public Guid WarehouseId { get; set; }
    public string? Notes { get; set; }
    public List<CreateGRLineDto> Lines { get; set; } = new();
}

public class CreateGRLineDto
{
    public Guid POLineId { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public string? LotNumber { get; set; }
    public Guid? LocationId { get; set; }
}

// Purchase Invoice DTOs
public class PurchaseInvoiceDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public string SupplierInvoiceNo { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public string SupplierName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal SubTotal { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
}

public class PurchaseInvoiceListDto
{
    public Guid Id { get; set; }
    public string DocumentNo { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public string SupplierName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public decimal BalanceAmount { get; set; }
}

public class PurchaseInvoiceFilterDto
{
    public string? SearchTerm { get; set; }
    public Guid? SupplierId { get; set; }
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CreatePurchaseInvoiceDto
{
    public Guid SupplierId { get; set; }
    public string SupplierInvoiceNo { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public Guid? GoodsReceiptId { get; set; }
    public List<CreatePurchaseInvoiceLineDto> Lines { get; set; } = new();
}

public class CreatePurchaseInvoiceLineDto
{
    public Guid ItemId { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TaxPercent { get; set; }
}
