using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ERP.Application.DTOs.Common;
using ERP.Application.DTOs.Production;
using ERP.Application.Interfaces;
using ERP.API.Attributes;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductionController : ControllerBase
{
    private readonly IProductionService _productionService;
    private readonly ILogger<ProductionController> _logger;

    public ProductionController(IProductionService productionService, ILogger<ProductionController> logger)
    {
        _productionService = productionService;
        _logger = logger;
    }

    #region Bill of Materials

    /// <summary>
    /// Get all BOMs with pagination
    /// </summary>
    [HttpGet("bom")]
    [RequirePermission("production.bom.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<BOMDto>>>> GetBOMs([FromQuery] FilterParams filter)
    {
        var result = await _productionService.GetBOMsAsync(filter);
        return Ok(ApiResponse<PagedResult<BOMDto>>.Ok(result));
    }

    /// <summary>
    /// Get BOM by ID
    /// </summary>
    [HttpGet("bom/{id}")]
    [RequirePermission("production.bom.view")]
    public async Task<ActionResult<ApiResponse<BOMDto>>> GetBOM(Guid id)
    {
        var result = await _productionService.GetBOMByIdAsync(id);
        if (result == null)
            return NotFound(ApiResponse<BOMDto>.Error("BOM not found", 404));
        return Ok(ApiResponse<BOMDto>.Ok(result));
    }

    /// <summary>
    /// Create a new BOM
    /// </summary>
    [HttpPost("bom")]
    [RequirePermission("production.bom.create")]
    public async Task<ActionResult<ApiResponse<BOMDto>>> CreateBOM([FromBody] CreateBOMRequest request)
    {
        try
        {
            var result = await _productionService.CreateBOMAsync(request);
            return CreatedAtAction(nameof(GetBOM), new { id = result.Id },
                ApiResponse<BOMDto>.Created(result, "BOM created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<BOMDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Work Centers

    /// <summary>
    /// Get all work centers
    /// </summary>
    [HttpGet("workcenters")]
    [RequirePermission("production.workcenter.view")]
    public async Task<ActionResult<ApiResponse<List<WorkCenterDto>>>> GetWorkCenters()
    {
        var result = await _productionService.GetWorkCentersAsync();
        return Ok(ApiResponse<List<WorkCenterDto>>.Ok(result));
    }

    /// <summary>
    /// Create a new work center
    /// </summary>
    [HttpPost("workcenters")]
    [RequirePermission("production.workcenter.create")]
    public async Task<ActionResult<ApiResponse<WorkCenterDto>>> CreateWorkCenter([FromBody] CreateWorkCenterRequest request)
    {
        try
        {
            var result = await _productionService.CreateWorkCenterAsync(request);
            return Ok(ApiResponse<WorkCenterDto>.Created(result, "Work center created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<WorkCenterDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Production Orders

    /// <summary>
    /// Get all production orders with pagination
    /// </summary>
    [HttpGet("orders")]
    [RequirePermission("production.order.view")]
    public async Task<ActionResult<ApiResponse<PagedResult<ProductionOrderDto>>>> GetProductionOrders([FromQuery] FilterParams filter)
    {
        var result = await _productionService.GetProductionOrdersAsync(filter);
        return Ok(ApiResponse<PagedResult<ProductionOrderDto>>.Ok(result));
    }

    /// <summary>
    /// Get production order by ID
    /// </summary>
    [HttpGet("orders/{id}")]
    [RequirePermission("production.order.view")]
    public async Task<ActionResult<ApiResponse<ProductionOrderDto>>> GetProductionOrder(Guid id)
    {
        var result = await _productionService.GetProductionOrderByIdAsync(id);
        if (result == null)
            return NotFound(ApiResponse<ProductionOrderDto>.Error("Production order not found", 404));
        return Ok(ApiResponse<ProductionOrderDto>.Ok(result));
    }

    /// <summary>
    /// Create a new production order
    /// </summary>
    [HttpPost("orders")]
    [RequirePermission("production.order.create")]
    public async Task<ActionResult<ApiResponse<ProductionOrderDto>>> CreateProductionOrder([FromBody] CreateProductionOrderRequest request)
    {
        try
        {
            var result = await _productionService.CreateProductionOrderAsync(request);
            return CreatedAtAction(nameof(GetProductionOrder), new { id = result.Id },
                ApiResponse<ProductionOrderDto>.Created(result, "Production order created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ProductionOrderDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Update production order status
    /// </summary>
    [HttpPatch("orders/{id}/status")]
    [RequirePermission("production.order.edit")]
    public async Task<ActionResult<ApiResponse<ProductionOrderDto>>> UpdateProductionOrderStatus(
        Guid id, [FromBody] ProductionOrderStatusRequest request)
    {
        if (id != request.Id)
            return BadRequest(ApiResponse<ProductionOrderDto>.Error("ID mismatch"));

        try
        {
            var result = await _productionService.UpdateProductionOrderStatusAsync(request);
            return Ok(ApiResponse<ProductionOrderDto>.Ok(result, "Status updated successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ProductionOrderDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Release production order for production
    /// </summary>
    [HttpPost("orders/{id}/release")]
    [RequirePermission("production.order.release")]
    public async Task<ActionResult<ApiResponse<ProductionOrderDto>>> ReleaseProductionOrder(Guid id)
    {
        try
        {
            var result = await _productionService.ReleaseProductionOrderAsync(id);
            return Ok(ApiResponse<ProductionOrderDto>.Ok(result, "Production order released successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ProductionOrderDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Issue materials for production
    /// </summary>
    [HttpPost("orders/{id}/issue-materials")]
    [RequirePermission("production.order.edit")]
    public async Task<ActionResult<ApiResponse<ProductionOrderDto>>> IssueMaterials(
        Guid id, [FromBody] MaterialIssueRequest request)
    {
        if (id != request.ProductionOrderId)
            return BadRequest(ApiResponse<ProductionOrderDto>.Error("ID mismatch"));

        try
        {
            var result = await _productionService.IssueMaterialsAsync(request);
            return Ok(ApiResponse<ProductionOrderDto>.Ok(result, "Materials issued successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ProductionOrderDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Record production result (output)
    /// </summary>
    [HttpPost("orders/{id}/results")]
    [RequirePermission("production.order.edit")]
    public async Task<ActionResult<ApiResponse<ProductionOrderDto>>> RecordProductionResult(
        Guid id, [FromBody] ProductionResultRequest request)
    {
        if (id != request.ProductionOrderId)
            return BadRequest(ApiResponse<ProductionOrderDto>.Error("ID mismatch"));

        try
        {
            var result = await _productionService.RecordProductionResultAsync(request);
            return Ok(ApiResponse<ProductionOrderDto>.Ok(result, "Production result recorded successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ProductionOrderDto>.Error(ex.Message));
        }
    }

    /// <summary>
    /// Complete production order
    /// </summary>
    [HttpPost("orders/{id}/complete")]
    [RequirePermission("production.order.edit")]
    public async Task<ActionResult<ApiResponse<ProductionOrderDto>>> CompleteProductionOrder(Guid id)
    {
        try
        {
            var result = await _productionService.CompleteProductionOrderAsync(id);
            return Ok(ApiResponse<ProductionOrderDto>.Ok(result, "Production order completed successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<ProductionOrderDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Routing

    /// <summary>
    /// Get routing for a BOM
    /// </summary>
    [HttpGet("bom/{bomId}/routing")]
    [RequirePermission("production.routing.view")]
    public async Task<ActionResult<ApiResponse<RoutingDto>>> GetRouting(Guid bomId)
    {
        var result = await _productionService.GetRoutingByBOMAsync(bomId);
        if (result == null)
            return NotFound(ApiResponse<RoutingDto>.Error("Routing not found", 404));
        return Ok(ApiResponse<RoutingDto>.Ok(result));
    }

    /// <summary>
    /// Create routing for a BOM
    /// </summary>
    [HttpPost("routing")]
    [RequirePermission("production.routing.create")]
    public async Task<ActionResult<ApiResponse<RoutingDto>>> CreateRouting([FromBody] CreateRoutingRequest request)
    {
        try
        {
            var result = await _productionService.CreateRoutingAsync(request);
            return Ok(ApiResponse<RoutingDto>.Created(result, "Routing created successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<RoutingDto>.Error(ex.Message));
        }
    }

    #endregion

    #region Lookups

    /// <summary>
    /// Get BOM lookup list
    /// </summary>
    [HttpGet("lookups/bom")]
    public async Task<ActionResult<ApiResponse<List<LookupItem>>>> GetBOMLookup()
    {
        var result = await _productionService.GetBOMLookupAsync();
        return Ok(ApiResponse<List<LookupItem>>.Ok(result));
    }

    /// <summary>
    /// Get work center lookup list
    /// </summary>
    [HttpGet("lookups/workcenters")]
    public async Task<ActionResult<ApiResponse<List<LookupItem>>>> GetWorkCenterLookup()
    {
        var result = await _productionService.GetWorkCenterLookupAsync();
        return Ok(ApiResponse<List<LookupItem>>.Ok(result));
    }

    #endregion
}
