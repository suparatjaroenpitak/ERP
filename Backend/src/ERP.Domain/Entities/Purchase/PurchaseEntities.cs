using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.Purchase;

/// <summary>
/// Supplier master data
/// </summary>
public class Supplier : BaseCompanyEntity
{
    public string SupplierCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? TaxId { get; set; }
    public string? ContactPerson { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Fax { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? Province { get; set; }
    public string? PostalCode { get; set; }
    public string? Country { get; set; } = "Thailand";
    public int PaymentTermDays { get; set; } = 30;
    public int LeadTimeDays { get; set; } = 7;
    public string Currency { get; set; } = "THB";
    public bool IsActive { get; set; } = true;
    public string? BankName { get; set; }
    public string? BankAccountNumber { get; set; }
    public string? BankAccountName { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ICollection<PurchaseRequisition> PurchaseRequisitions { get; set; } = new List<PurchaseRequisition>();
    public virtual ICollection<PurchaseOrder> PurchaseOrders { get; set; } = new List<PurchaseOrder>();
    public virtual ICollection<AccountsPayable> AccountsPayables { get; set; } = new List<AccountsPayable>();
}

/// <summary>
/// Purchase Requisition (PR)
/// </summary>
public class PurchaseRequisition : BaseCompanyEntity
{
    public string PRNumber { get; set; } = string.Empty;
    public DateTime PRDate { get; set; }
    public DateTime RequiredDate { get; set; }
    public Guid? SuggestedSupplierId { get; set; }
    public Guid RequestedBy { get; set; }
    public string? Department { get; set; }
    public PurchaseRequisitionStatus Status { get; set; } = PurchaseRequisitionStatus.Draft;
    public decimal EstimatedTotal { get; set; }
    public string Currency { get; set; } = "THB";
    public string? Purpose { get; set; }
    public string? Notes { get; set; }
    public Guid? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? RejectionReason { get; set; }
    
    // Navigation
    public virtual Supplier? SuggestedSupplier { get; set; }
    public virtual ICollection<PurchaseRequisitionLine> Lines { get; set; } = new List<PurchaseRequisitionLine>();
    public virtual ICollection<PurchaseOrder> PurchaseOrders { get; set; } = new List<PurchaseOrder>();
}

/// <summary>
/// Purchase Requisition line items
/// </summary>
public class PurchaseRequisitionLine : BaseEntity
{
    public Guid PurchaseRequisitionId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string? Description { get; set; }
    public decimal RequestedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal EstimatedUnitPrice { get; set; }
    public decimal EstimatedLineTotal { get; set; }
    public Guid? WarehouseId { get; set; }
    
    // Navigation
    public virtual PurchaseRequisition PurchaseRequisition { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
    public virtual Inventory.Warehouse? Warehouse { get; set; }
}

/// <summary>
/// Purchase Order (PO)
/// </summary>
public class PurchaseOrder : BaseCompanyEntity
{
    public string PONumber { get; set; } = string.Empty;
    public DateTime PODate { get; set; }
    public DateTime ExpectedDeliveryDate { get; set; }
    public Guid SupplierId { get; set; }
    public Guid? PurchaseRequisitionId { get; set; }
    public PurchaseOrderStatus Status { get; set; } = PurchaseOrderStatus.Draft;
    public decimal SubTotal { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatRate { get; set; } = 7;
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public int PaymentTermDays { get; set; } = 30;
    public string? DeliveryAddress { get; set; }
    public string? DeliveryTerms { get; set; }
    public string? Notes { get; set; }
    public string? InternalNotes { get; set; }
    public Guid? BuyerId { get; set; }
    public Guid? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public DateTime? SentToSupplierAt { get; set; }
    
    // Navigation
    public virtual Supplier Supplier { get; set; } = null!;
    public virtual PurchaseRequisition? PurchaseRequisition { get; set; }
    public virtual ICollection<PurchaseOrderLine> Lines { get; set; } = new List<PurchaseOrderLine>();
    public virtual ICollection<GoodsReceipt> GoodsReceipts { get; set; } = new List<GoodsReceipt>();
    public virtual ICollection<PurchaseInvoice> Invoices { get; set; } = new List<PurchaseInvoice>();
}

/// <summary>
/// Purchase Order line items
/// </summary>
public class PurchaseOrderLine : BaseEntity
{
    public Guid PurchaseOrderId { get; set; }
    public Guid? PRLineId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string? Description { get; set; }
    public decimal OrderedQuantity { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public decimal InvoicedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal LineTotal { get; set; }
    public Guid? WarehouseId { get; set; }
    
    // Navigation
    public virtual PurchaseOrder PurchaseOrder { get; set; } = null!;
    public virtual PurchaseRequisitionLine? PRLine { get; set; }
    public virtual Inventory.Item Item { get; set; } = null!;
    public virtual Inventory.Warehouse? Warehouse { get; set; }
}

/// <summary>
/// Goods Receipt (GR)
/// </summary>
public class GoodsReceipt : BaseCompanyEntity
{
    public string GRNumber { get; set; } = string.Empty;
    public DateTime GRDate { get; set; }
    public Guid PurchaseOrderId { get; set; }
    public Guid SupplierId { get; set; }
    public GoodsReceiptStatus Status { get; set; } = GoodsReceiptStatus.Draft;
    public string? SupplierDeliveryNote { get; set; }
    public Guid WarehouseId { get; set; }
    public string? Notes { get; set; }
    public Guid? ReceivedBy { get; set; }
    public DateTime? ReceivedAt { get; set; }
    public bool RequiresQC { get; set; } = true;
    
    // Navigation
    public virtual PurchaseOrder PurchaseOrder { get; set; } = null!;
    public virtual Supplier Supplier { get; set; } = null!;
    public virtual Inventory.Warehouse Warehouse { get; set; } = null!;
    public virtual ICollection<GoodsReceiptLine> Lines { get; set; } = new List<GoodsReceiptLine>();
}

/// <summary>
/// Goods Receipt line items
/// </summary>
public class GoodsReceiptLine : BaseEntity
{
    public Guid GoodsReceiptId { get; set; }
    public Guid PurchaseOrderLineId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public decimal ReceivedQuantity { get; set; }
    public decimal AcceptedQuantity { get; set; }
    public decimal RejectedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public Guid? LocationId { get; set; }
    public QCResult QCStatus { get; set; } = QCResult.Pending;
    public string? QCNotes { get; set; }
    
    // Navigation
    public virtual GoodsReceipt GoodsReceipt { get; set; } = null!;
    public virtual PurchaseOrderLine PurchaseOrderLine { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
    public virtual Inventory.Location? Location { get; set; }
}

/// <summary>
/// Purchase Invoice
/// </summary>
public class PurchaseInvoice : BaseCompanyEntity
{
    public string InvoiceNumber { get; set; } = string.Empty;
    public string? SupplierInvoiceNumber { get; set; }
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public Guid SupplierId { get; set; }
    public Guid PurchaseOrderId { get; set; }
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;
    public decimal SubTotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatRate { get; set; } = 7;
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Supplier Supplier { get; set; } = null!;
    public virtual PurchaseOrder PurchaseOrder { get; set; } = null!;
    public virtual ICollection<PurchaseInvoiceLine> Lines { get; set; } = new List<PurchaseInvoiceLine>();
    public virtual ICollection<PurchasePayment> Payments { get; set; } = new List<PurchasePayment>();
}

/// <summary>
/// Purchase Invoice line items
/// </summary>
public class PurchaseInvoiceLine : BaseEntity
{
    public Guid InvoiceId { get; set; }
    public Guid PurchaseOrderLineId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string? Description { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal LineTotal { get; set; }
    
    // Navigation
    public virtual PurchaseInvoice Invoice { get; set; } = null!;
    public virtual PurchaseOrderLine PurchaseOrderLine { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
}

/// <summary>
/// Purchase Payment (Payment to supplier)
/// </summary>
public class PurchasePayment : BaseCompanyEntity
{
    public string PaymentNumber { get; set; } = string.Empty;
    public DateTime PaymentDate { get; set; }
    public Guid SupplierId { get; set; }
    public Guid InvoiceId { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "THB";
    public string PaymentMethod { get; set; } = string.Empty;
    public string? BankName { get; set; }
    public string? BankAccount { get; set; }
    public string? CheckNumber { get; set; }
    public string? TransactionReference { get; set; }
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Supplier Supplier { get; set; } = null!;
    public virtual PurchaseInvoice Invoice { get; set; } = null!;
}

/// <summary>
/// Accounts Payable (AP)
/// </summary>
public class AccountsPayable : BaseCompanyEntity
{
    public Guid SupplierId { get; set; }
    public Guid InvoiceId { get; set; }
    public decimal OriginalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public DateTime DueDate { get; set; }
    public int DaysOverdue { get; set; }
    public bool IsOverdue { get; set; }
    
    // Navigation
    public virtual Supplier Supplier { get; set; } = null!;
    public virtual PurchaseInvoice Invoice { get; set; } = null!;
}
