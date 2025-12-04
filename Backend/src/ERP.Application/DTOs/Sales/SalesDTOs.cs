using ERP.Domain.Enums;

namespace ERP.Application.DTOs.Sales;

#region Customer DTOs

public class CustomerDto
{
    public Guid Id { get; set; }
    public string CustomerCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? TaxId { get; set; }
    public string? ContactPerson { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? Province { get; set; }
    public string? PostalCode { get; set; }
    public string? Country { get; set; }
    public int PaymentTermDays { get; set; }
    public decimal CreditLimit { get; set; }
    public string Currency { get; set; } = "THB";
    public bool IsActive { get; set; }
    public decimal? OutstandingBalance { get; set; }
}

public class CreateCustomerRequest
{
    public string CustomerCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public string? TaxId { get; set; }
    public string? ContactPerson { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? Province { get; set; }
    public string? PostalCode { get; set; }
    public string? Country { get; set; } = "Thailand";
    public string? ShippingAddress { get; set; }
    public int PaymentTermDays { get; set; } = 30;
    public decimal CreditLimit { get; set; } = 0;
    public string Currency { get; set; } = "THB";
    public string? Notes { get; set; }
}

public class UpdateCustomerRequest : CreateCustomerRequest
{
    public Guid Id { get; set; }
    public bool IsActive { get; set; } = true;
}

#endregion

#region Sales Order DTOs

public class SalesOrderDto
{
    public Guid Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public DateTime? RequestedDeliveryDate { get; set; }
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string? CustomerPONumber { get; set; }
    public SalesOrderStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public decimal SubTotal { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatRate { get; set; }
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public string? Notes { get; set; }
    public List<SalesOrderLineDto> Lines { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
}

public class SalesOrderLineDto
{
    public Guid Id { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal OrderedQuantity { get; set; }
    public decimal DeliveredQuantity { get; set; }
    public decimal RemainingQuantity => OrderedQuantity - DeliveredQuantity;
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal LineTotal { get; set; }
    public Guid? WarehouseId { get; set; }
    public string? WarehouseName { get; set; }
}

public class CreateSalesOrderRequest
{
    public DateTime OrderDate { get; set; } = DateTime.Today;
    public DateTime? RequestedDeliveryDate { get; set; }
    public Guid CustomerId { get; set; }
    public string? CustomerPONumber { get; set; }
    public Guid? QuotationId { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatRate { get; set; } = 7;
    public int PaymentTermDays { get; set; } = 30;
    public string? ShippingAddress { get; set; }
    public string? DeliveryTerms { get; set; }
    public string? Notes { get; set; }
    public string? InternalNotes { get; set; }
    public List<CreateSalesOrderLineRequest> Lines { get; set; } = new();
}

public class CreateSalesOrderLineRequest
{
    public Guid ItemId { get; set; }
    public string? Description { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public Guid? WarehouseId { get; set; }
}

public class UpdateSalesOrderRequest : CreateSalesOrderRequest
{
    public Guid Id { get; set; }
}

public class SalesOrderStatusUpdateRequest
{
    public Guid Id { get; set; }
    public SalesOrderStatus Status { get; set; }
    public string? Reason { get; set; }
}

#endregion

#region Quotation DTOs

public class QuotationDto
{
    public Guid Id { get; set; }
    public string QuotationNumber { get; set; } = string.Empty;
    public DateTime QuotationDate { get; set; }
    public DateTime ValidUntil { get; set; }
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public QuotationStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public decimal SubTotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public List<QuotationLineDto> Lines { get; set; } = new();
}

public class QuotationLineDto
{
    public Guid Id { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal LineTotal { get; set; }
}

public class CreateQuotationRequest
{
    public DateTime QuotationDate { get; set; } = DateTime.Today;
    public int ValidityDays { get; set; } = 30;
    public Guid CustomerId { get; set; }
    public string? CustomerReference { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal VatRate { get; set; } = 7;
    public string? DeliveryTerms { get; set; }
    public string? Notes { get; set; }
    public List<CreateQuotationLineRequest> Lines { get; set; } = new();
}

public class CreateQuotationLineRequest
{
    public Guid ItemId { get; set; }
    public string? Description { get; set; }
    public decimal Quantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal DiscountPercent { get; set; }
}

#endregion

#region Delivery Order DTOs

public class DeliveryOrderDto
{
    public Guid Id { get; set; }
    public string DeliveryNumber { get; set; } = string.Empty;
    public DateTime DeliveryDate { get; set; }
    public Guid SalesOrderId { get; set; }
    public string SalesOrderNumber { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public DeliveryOrderStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public string? ShippingAddress { get; set; }
    public string? TrackingNumber { get; set; }
    public List<DeliveryOrderLineDto> Lines { get; set; } = new();
}

public class DeliveryOrderLineDto
{
    public Guid Id { get; set; }
    public int LineNumber { get; set; }
    public Guid ItemId { get; set; }
    public string ItemCode { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public decimal DeliveredQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
}

public class CreateDeliveryOrderRequest
{
    public DateTime DeliveryDate { get; set; } = DateTime.Today;
    public Guid SalesOrderId { get; set; }
    public string? ShippingAddress { get; set; }
    public string? ShippingMethod { get; set; }
    public Guid? WarehouseId { get; set; }
    public string? Notes { get; set; }
    public List<CreateDeliveryOrderLineRequest> Lines { get; set; } = new();
}

public class CreateDeliveryOrderLineRequest
{
    public Guid SalesOrderLineId { get; set; }
    public Guid ItemId { get; set; }
    public decimal DeliveredQuantity { get; set; }
    public string UnitOfMeasure { get; set; } = string.Empty;
    public string? LotNumber { get; set; }
    public string? SerialNumber { get; set; }
}

#endregion

#region Invoice DTOs

public class SalesInvoiceDto
{
    public Guid Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public InvoiceStatus Status { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public decimal SubTotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal VatAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal BalanceAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public int DaysOverdue { get; set; }
}

#endregion
