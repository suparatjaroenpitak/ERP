using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.Sales;

/// <summary>
/// Customer master data
/// </summary>
public class Customer : BaseCompanyEntity
{
    public string CustomerCode { get; set; } = string.Empty;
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
    public string? ShippingAddress { get; set; }
    public int PaymentTermDays { get; set; } = 30;
    public decimal CreditLimit { get; set; } = 0;
    public string Currency { get; set; } = "THB";
    public bool IsActive { get; set; } = true;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ICollection<Quotation> Quotations { get; set; } = new List<Quotation>();
    public virtual ICollection<SalesOrder> SalesOrders { get; set; } = new List<SalesOrder>();
    public virtual ICollection<AccountsReceivable> AccountsReceivables { get; set; } = new List<AccountsReceivable>();
}

/// <summary>
/// Quotation/Price Quote
/// </summary>
public class Quotation : BaseCompanyEntity
{
    public string QuotationNumber { get; set; } = string.Empty;
    public DateTime QuotationDate { get; set; }
    public DateTime ValidUntil { get; set; }
    public Guid CustomerId { get; set; }
    public string? CustomerReference { get; set; }
    public QuotationStatus Status { get; set; } = QuotationStatus.Draft;
    public decimal SubTotal { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatRate { get; set; } = 7;
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public int PaymentTermDays { get; set; } = 30;
    public string? DeliveryTerms { get; set; }
    public string? Notes { get; set; }
    public string? InternalNotes { get; set; }
    public Guid? SalesPersonId { get; set; }
    public Guid? ConvertedToOrderId { get; set; }
    
    // Navigation
    public virtual Customer Customer { get; set; } = null!;
    public virtual ICollection<QuotationLine> Lines { get; set; } = new List<QuotationLine>();
    public virtual SalesOrder? ConvertedToOrder { get; set; }
}

/// <summary>
/// Quotation line items
/// </summary>
public class QuotationLine : BaseEntity
{
    public Guid QuotationId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string? Description { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal LineTotal { get; set; }
    
    // Navigation
    public virtual Quotation Quotation { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
}

/// <summary>
/// Sales Order
/// </summary>
public class SalesOrder : BaseCompanyEntity
{
    public string OrderNumber { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public DateTime? RequestedDeliveryDate { get; set; }
    public Guid CustomerId { get; set; }
    public string? CustomerPONumber { get; set; }
    public Guid? QuotationId { get; set; }
    public SalesOrderStatus Status { get; set; } = SalesOrderStatus.Draft;
    public decimal SubTotal { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatRate { get; set; } = 7;
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public int PaymentTermDays { get; set; } = 30;
    public string? ShippingAddress { get; set; }
    public string? DeliveryTerms { get; set; }
    public string? Notes { get; set; }
    public string? InternalNotes { get; set; }
    public Guid? SalesPersonId { get; set; }
    public Guid? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    
    // Navigation
    public virtual Customer Customer { get; set; } = null!;
    public virtual Quotation? Quotation { get; set; }
    public virtual ICollection<SalesOrderLine> Lines { get; set; } = new List<SalesOrderLine>();
    public virtual ICollection<DeliveryOrder> DeliveryOrders { get; set; } = new List<DeliveryOrder>();
    public virtual ICollection<SalesInvoice> Invoices { get; set; } = new List<SalesInvoice>();
}

/// <summary>
/// Sales Order line items
/// </summary>
public class SalesOrderLine : BaseEntity
{
    public Guid SalesOrderId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string? Description { get; set; }
    public decimal OrderedQuantity { get; set; }
    public decimal DeliveredQuantity { get; set; }
    public decimal InvoicedQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal LineTotal { get; set; }
    public Guid? WarehouseId { get; set; }
    
    // Navigation
    public virtual SalesOrder SalesOrder { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
    public virtual Inventory.Warehouse? Warehouse { get; set; }
}

/// <summary>
/// Delivery Order
/// </summary>
public class DeliveryOrder : BaseCompanyEntity
{
    public string DeliveryNumber { get; set; } = string.Empty;
    public DateTime DeliveryDate { get; set; }
    public Guid SalesOrderId { get; set; }
    public Guid CustomerId { get; set; }
    public DeliveryOrderStatus Status { get; set; } = DeliveryOrderStatus.Draft;
    public string? ShippingAddress { get; set; }
    public string? ShippingMethod { get; set; }
    public string? TrackingNumber { get; set; }
    public string? Notes { get; set; }
    public Guid? WarehouseId { get; set; }
    public Guid? DeliveredBy { get; set; }
    public DateTime? DeliveredAt { get; set; }
    public string? ReceivedByName { get; set; }
    public string? ReceivedBySignature { get; set; }
    
    // Navigation
    public virtual SalesOrder SalesOrder { get; set; } = null!;
    public virtual Customer Customer { get; set; } = null!;
    public virtual Inventory.Warehouse? Warehouse { get; set; }
    public virtual ICollection<DeliveryOrderLine> Lines { get; set; } = new List<DeliveryOrderLine>();
}

/// <summary>
/// Delivery Order line items
/// </summary>
public class DeliveryOrderLine : BaseEntity
{
    public Guid DeliveryOrderId { get; set; }
    public Guid SalesOrderLineId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public decimal DeliveredQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public string? SerialNumber { get; set; }
    
    // Navigation
    public virtual DeliveryOrder DeliveryOrder { get; set; } = null!;
    public virtual SalesOrderLine SalesOrderLine { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
}

/// <summary>
/// Sales Invoice
/// </summary>
public class SalesInvoice : BaseCompanyEntity
{
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public Guid CustomerId { get; set; }
    public Guid SalesOrderId { get; set; }
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;
    public decimal SubTotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatRate { get; set; } = 7;
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public string? BillingAddress { get; set; }
    public string? Notes { get; set; }
    public string? PdfUrl { get; set; }
    
    // Navigation
    public virtual Customer Customer { get; set; } = null!;
    public virtual SalesOrder SalesOrder { get; set; } = null!;
    public virtual ICollection<SalesInvoiceLine> Lines { get; set; } = new List<SalesInvoiceLine>();
    public virtual ICollection<Receipt> Receipts { get; set; } = new List<Receipt>();
}

/// <summary>
/// Sales Invoice line items
/// </summary>
public class SalesInvoiceLine : BaseEntity
{
    public Guid InvoiceId { get; set; }
    public Guid SalesOrderLineId { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string? Description { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal LineTotal { get; set; }
    
    // Navigation
    public virtual SalesInvoice Invoice { get; set; } = null!;
    public virtual SalesOrderLine SalesOrderLine { get; set; } = null!;
    public virtual Inventory.Item Item { get; set; } = null!;
}

/// <summary>
/// Receipt / Payment received from customer
/// </summary>
public class Receipt : BaseCompanyEntity
{
    public string ReceiptNumber { get; set; } = string.Empty;
    public DateTime ReceiptDate { get; set; }
    public Guid CustomerId { get; set; }
    public Guid InvoiceId { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "THB";
    public string PaymentMethod { get; set; } = string.Empty;
    public string? BankName { get; set; }
    public string? BankAccount { get; set; }
    public string? CheckNumber { get; set; }
    public string? TransactionReference { get; set; }
    public ReceiptStatus Status { get; set; } = ReceiptStatus.Draft;
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Customer Customer { get; set; } = null!;
    public virtual SalesInvoice Invoice { get; set; } = null!;
}

/// <summary>
/// Accounts Receivable (AR)
/// </summary>
public class AccountsReceivable : BaseCompanyEntity
{
    public Guid CustomerId { get; set; }
    public Guid InvoiceId { get; set; }
    public decimal OriginalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public DateTime DueDate { get; set; }
    public int DaysOverdue { get; set; }
    public bool IsOverdue { get; set; }
    
    // Navigation
    public virtual Customer Customer { get; set; } = null!;
    public virtual SalesInvoice Invoice { get; set; } = null!;
}
