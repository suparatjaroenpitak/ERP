using ERP.Application.DTOs.Common;
using ERP.Application.DTOs.Sales;

namespace ERP.Application.Interfaces;

public interface ISalesService
{
    // Customers
    Task<PagedResult<CustomerDto>> GetCustomersAsync(FilterParams filter);
    Task<CustomerDto?> GetCustomerByIdAsync(Guid id);
    Task<CustomerDto> CreateCustomerAsync(CreateCustomerRequest request);
    Task<CustomerDto> UpdateCustomerAsync(UpdateCustomerRequest request);
    Task DeleteCustomerAsync(Guid id);
    Task<List<LookupItem>> GetCustomerLookupAsync();

    // Quotations
    Task<PagedResult<QuotationDto>> GetQuotationsAsync(FilterParams filter);
    Task<QuotationDto?> GetQuotationByIdAsync(Guid id);
    Task<QuotationDto> CreateQuotationAsync(CreateQuotationRequest request);
    Task<SalesOrderDto> ConvertQuotationToOrderAsync(Guid quotationId);

    // Sales Orders
    Task<PagedResult<SalesOrderDto>> GetSalesOrdersAsync(FilterParams filter);
    Task<SalesOrderDto?> GetSalesOrderByIdAsync(Guid id);
    Task<SalesOrderDto> CreateSalesOrderAsync(CreateSalesOrderRequest request);
    Task<SalesOrderDto> UpdateSalesOrderAsync(UpdateSalesOrderRequest request);
    Task<SalesOrderDto> UpdateSalesOrderStatusAsync(SalesOrderStatusUpdateRequest request);
    Task<SalesOrderDto> ApproveSalesOrderAsync(Guid id);

    // Delivery Orders
    Task<PagedResult<DeliveryOrderDto>> GetDeliveryOrdersAsync(FilterParams filter);
    Task<DeliveryOrderDto> CreateDeliveryOrderAsync(CreateDeliveryOrderRequest request);

    // Invoices
    Task<PagedResult<SalesInvoiceDto>> GetInvoicesAsync(FilterParams filter);
}
