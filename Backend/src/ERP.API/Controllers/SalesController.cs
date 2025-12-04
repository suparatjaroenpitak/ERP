using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ERP.Application.DTOs.Common;
using ERP.Application.DTOs.Sales;
using ERP.Application.Interfaces;
using ERP.API.Attributes;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SalesController : ControllerBase
{
    private readonly ISalesService _salesService;
    private readonly ILogger<SalesController> _logger;

    public SalesController(ISalesService salesService, ILogger<SalesController> logger)
    {
        _salesService = salesService;
        _logger = logger;
    }

    #region Customers

    /// <summary>
    /// Get all customers with pagination and filtering
    /// </summary>
    [HttpGet("customers")]
    [RequirePermission("sales.customer.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<CustomerDto>>>> GetCustomers([FromQuery] FilterParams filter)
    {
        var result = await _salesService.GetCustomersAsync(filter);
        return Ok(ApiResponse<PagedResult<CustomerDto>>.Ok(result));
    }

    /// <summary>
    /// Get customer by ID
    /// </summary>
    [HttpGet("customers/{id}")]
    [RequirePermission("sales.customer.view")]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> GetCustomer(Guid id)
    {
        var result = await _salesService.GetCustomerByIdAsync(id);
        if (result == null)
            return NotFound(ApiResponse<CustomerDto>.Error("Customer not found", 404));
        return Ok(ApiResponse<CustomerDto>.Ok(result));
    }

    /// <summary>
    /// Create a new customer
    /// </summary>
    [HttpPost("customers")]
    [RequirePermission("sales.customer.create")]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> CreateCustomer([FromBody] CreateCustomerRequest request)
    {
        try
        {
            var result = await _salesService.CreateCustomerAsync(request);
            return CreatedAtAction(nameof(GetCustomer), new { id = result.Id }, 
                ApiResponse<CustomerDto>.Created(result, "Customer created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<CustomerDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Update customer
    /// </summary>
    [HttpPut("customers/{id}")]
    [RequirePermission("sales.customer.edit")]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> UpdateCustomer(Guid id, [FromBody] UpdateCustomerRequest request)
    {
        if (id != request.Id)
            return BadRequest(ApiResponse<CustomerDto>.Error("ID mismatch"));

        try
        {
            var result = await _salesService.UpdateCustomerAsync(request);
            return Ok(ApiResponse<CustomerDto>.Ok(result, "Customer updated successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<CustomerDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Delete customer
    /// </summary>
    [HttpDelete("customers/{id}")]
    [RequirePermission("sales.customer.delete")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteCustomer(Guid id)
    {
        try
        {
            await _salesService.DeleteCustomerAsync(id);
            return Ok(ApiResponse<bool>.Ok(true, "Customer deleted successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<bool>.Error(ex.Message));
        }
    }

    #endregion

    #region Quotations

    /// <summary>
    /// Get all quotations with pagination and filtering
    /// </summary>
    [HttpGet("quotations")]
    [RequirePermission("sales.quotation.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<QuotationDto>>>> GetQuotations([FromQuery] FilterParams filter)
    {
        var result = await _salesService.GetQuotationsAsync(filter);
        return Ok(ApiResponse<PagedResult<QuotationDto>>.Ok(result));
    }

    /// <summary>
    /// Get quotation by ID
    /// </summary>
    [HttpGet("quotations/{id}")]
    [RequirePermission("sales.quotation.view")]
    public async Task<ActionResult<ApiResponse<QuotationDto>>> GetQuotation(Guid id)
    {
        var result = await _salesService.GetQuotationByIdAsync(id);
        if (result == null)
            return NotFound(ApiResponse<QuotationDto>.Error("Quotation not found", 404));
        return Ok(ApiResponse<QuotationDto>.Ok(result));
    }

    /// <summary>
    /// Create a new quotation
    /// </summary>
    [HttpPost("quotations")]
    [RequirePermission("sales.quotation.create")]
    public async Task<ActionResult<ApiResponse<QuotationDto>>> CreateQuotation([FromBody] CreateQuotationRequest request)
    {
        try
        {
            var result = await _salesService.CreateQuotationAsync(request);
            return CreatedAtAction(nameof(GetQuotation), new { id = result.Id },
                ApiResponse<QuotationDto>.Created(result, "Quotation created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<QuotationDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Convert quotation to sales order
    /// </summary>
    [HttpPost("quotations/{id}/convert")]
    [RequirePermission("sales.quotation.edit")]
    [RequirePermission("sales.salesorder.create")]
    public async Task<ActionResult<ApiResponse<SalesOrderDto>>> ConvertQuotationToOrder(Guid id)
    {
        try
        {
            var result = await _salesService.ConvertQuotationToOrderAsync(id);
            return Ok(ApiResponse<SalesOrderDto>.Ok(result, "Quotation converted to sales order successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<SalesOrderDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Sales Orders

    /// <summary>
    /// Get all sales orders with pagination and filtering
    /// </summary>
    [HttpGet("orders")]
    [RequirePermission("sales.salesorder.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<SalesOrderDto>>>> GetSalesOrders([FromQuery] FilterParams filter)
    {
        var result = await _salesService.GetSalesOrdersAsync(filter);
        return Ok(ApiResponse<PagedResult<SalesOrderDto>>.Ok(result));
    }

    /// <summary>
    /// Get sales order by ID
    /// </summary>
    [HttpGet("orders/{id}")]
    [RequirePermission("sales.salesorder.view")]
    public async Task<ActionResult<ApiResponse<SalesOrderDto>>> GetSalesOrder(Guid id)
    {
        var result = await _salesService.GetSalesOrderByIdAsync(id);
        if (result == null)
            return NotFound(ApiResponse<SalesOrderDto>.Error("Sales order not found", 404));
        return Ok(ApiResponse<SalesOrderDto>.Ok(result));
    }

    /// <summary>
    /// Create a new sales order
    /// </summary>
    [HttpPost("orders")]
    [RequirePermission("sales.salesorder.create")]
    public async Task<ActionResult<ApiResponse<SalesOrderDto>>> CreateSalesOrder([FromBody] CreateSalesOrderRequest request)
    {
        try
        {
            var result = await _salesService.CreateSalesOrderAsync(request);
            return CreatedAtAction(nameof(GetSalesOrder), new { id = result.Id },
                ApiResponse<SalesOrderDto>.Created(result, "Sales order created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<SalesOrderDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Update sales order
    /// </summary>
    [HttpPut("orders/{id}")]
    [RequirePermission("sales.salesorder.edit")]
    public async Task<ActionResult<ApiResponse<SalesOrderDto>>> UpdateSalesOrder(Guid id, [FromBody] UpdateSalesOrderRequest request)
    {
        if (id != request.Id)
            return BadRequest(ApiResponse<SalesOrderDto>.Error("ID mismatch"));

        try
        {
            var result = await _salesService.UpdateSalesOrderAsync(request);
            return Ok(ApiResponse<SalesOrderDto>.Ok(result, "Sales order updated successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<SalesOrderDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Update sales order status
    /// </summary>
    [HttpPatch("orders/{id}/status")]
    [RequirePermission("sales.salesorder.edit")]
    public async Task<ActionResult<ApiResponse<SalesOrderDto>>> UpdateSalesOrderStatus(Guid id, [FromBody] SalesOrderStatusUpdateRequest request)
    {
        if (id != request.Id)
            return BadRequest(ApiResponse<SalesOrderDto>.Error("ID mismatch"));

        try
        {
            var result = await _salesService.UpdateSalesOrderStatusAsync(request);
            return Ok(ApiResponse<SalesOrderDto>.Ok(result, "Sales order status updated successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<SalesOrderDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Approve sales order
    /// </summary>
    [HttpPost("orders/{id}/approve")]
    [RequirePermission("sales.salesorder.approve")]
    public async Task<ActionResult<ApiResponse<SalesOrderDto>>> ApproveSalesOrder(Guid id)
    {
        try
        {
            var result = await _salesService.ApproveSalesOrderAsync(id);
            return Ok(ApiResponse<SalesOrderDto>.Ok(result, "Sales order approved successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<SalesOrderDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Delivery Orders

    /// <summary>
    /// Get all delivery orders
    /// </summary>
    [HttpGet("deliveries")]
    [RequirePermission("sales.delivery.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<DeliveryOrderDto>>>> GetDeliveryOrders([FromQuery] FilterParams filter)
    {
        var result = await _salesService.GetDeliveryOrdersAsync(filter);
        return Ok(ApiResponse<PagedResult<DeliveryOrderDto>>.Ok(result));
    }

    /// <summary>
    /// Create delivery order from sales order
    /// </summary>
    [HttpPost("deliveries")]
    [RequirePermission("sales.delivery.create")]
    public async Task<ActionResult<ApiResponse<DeliveryOrderDto>>> CreateDeliveryOrder([FromBody] CreateDeliveryOrderRequest request)
    {
        try
        {
            var result = await _salesService.CreateDeliveryOrderAsync(request);
            return CreatedAtAction(nameof(GetDeliveryOrders), new { id = result.Id },
                ApiResponse<DeliveryOrderDto>.Created(result, "Delivery order created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<DeliveryOrderDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Invoices

    /// <summary>
    /// Get all sales invoices
    /// </summary>
    [HttpGet("invoices")]
    [RequirePermission("sales.invoice.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<SalesInvoiceDto>>>> GetInvoices([FromQuery] FilterParams filter)
    {
        var result = await _salesService.GetInvoicesAsync(filter);
        return Ok(ApiResponse<PagedResult<SalesInvoiceDto>>.Ok(result));
    }

    #endregion

    #region Lookups

    /// <summary>
    /// Get customer lookup list
    /// </summary>
    [HttpGet("lookups/customers")]
    public async Task<ActionResult<ApiResponse<List<LookupItem>>>> GetCustomerLookup()
    {
        var result = await _salesService.GetCustomerLookupAsync();
        return Ok(ApiResponse<List<LookupItem>>.Ok(result));
    }

    #endregion
}
