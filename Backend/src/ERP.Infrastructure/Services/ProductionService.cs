using ERP.Application.DTOs.Production;
using ERP.Application.Interfaces;
using ERP.Domain.Entities.Production;
using ERP.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ERP.Infrastructure.Services;

public class ProductionService : IProductionService
{
    private readonly ERPDbContext _context;

    public ProductionService(ERPDbContext context)
    {
        _context = context;
    }

    #region BOM

    public async Task<List<BOMDto>> GetBOMsAsync(Guid companyId, BOMFilterDto filter)
    {
        var query = _context.BOMs
            .Include(b => b.Item)
            .Where(b => b.CompanyId == companyId && !b.IsDeleted);

        if (!string.IsNullOrEmpty(filter.Search))
        {
            query = query.Where(b => 
                b.BOMNo.Contains(filter.Search) || 
                b.Item.Name.Contains(filter.Search) ||
                b.Item.Code.Contains(filter.Search));
        }

        if (filter.ItemId.HasValue)
        {
            query = query.Where(b => b.ItemId == filter.ItemId);
        }

        if (filter.IsActive.HasValue)
        {
            query = query.Where(b => b.IsActive == filter.IsActive);
        }

        var boms = await query
            .OrderByDescending(b => b.CreatedAt)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        return boms.Select(MapToBOMDto).ToList();
    }

    public async Task<BOMDto?> GetBOMByIdAsync(Guid companyId, Guid bomId)
    {
        var bom = await _context.BOMs
            .Include(b => b.Item)
            .Include(b => b.Lines).ThenInclude(l => l.Item)
            .FirstOrDefaultAsync(b => b.Id == bomId && b.CompanyId == companyId && !b.IsDeleted);

        return bom != null ? MapToBOMDto(bom) : null;
    }

    public async Task<BOMDto> CreateBOMAsync(Guid companyId, Guid userId, CreateBOMDto dto)
    {
        var bomNo = await GenerateBOMNoAsync(companyId);

        var bom = new BOM
        {
            CompanyId = companyId,
            BOMNo = bomNo,
            ItemId = dto.ItemId,
            Quantity = dto.Quantity,
            Description = dto.Description,
            IsActive = true,
            CreatedBy = userId.ToString()
        };

        _context.BOMs.Add(bom);

        foreach (var lineDto in dto.Lines)
        {
            var line = new BOMLine
            {
                BOMId = bom.Id,
                ItemId = lineDto.ItemId,
                Quantity = lineDto.Quantity,
                Unit = lineDto.Unit,
                WastagePercent = lineDto.WastagePercent,
                Sequence = lineDto.Sequence,
                Notes = lineDto.Notes
            };
            _context.BOMLines.Add(line);
        }

        await _context.SaveChangesAsync();

        return await GetBOMByIdAsync(companyId, bom.Id) ?? throw new Exception("Failed to create BOM");
    }

    public async Task<BOMDto> UpdateBOMAsync(Guid companyId, Guid bomId, Guid userId, UpdateBOMDto dto)
    {
        var bom = await _context.BOMs
            .Include(b => b.Lines)
            .FirstOrDefaultAsync(b => b.Id == bomId && b.CompanyId == companyId && !b.IsDeleted);

        if (bom == null)
            throw new KeyNotFoundException("BOM not found");

        bom.Quantity = dto.Quantity;
        bom.Description = dto.Description;
        bom.IsActive = dto.IsActive;
        bom.UpdatedBy = userId.ToString();
        bom.UpdatedAt = DateTime.UtcNow;

        // Remove existing lines
        _context.BOMLines.RemoveRange(bom.Lines);

        // Add new lines
        foreach (var lineDto in dto.Lines)
        {
            var line = new BOMLine
            {
                BOMId = bom.Id,
                ItemId = lineDto.ItemId,
                Quantity = lineDto.Quantity,
                Unit = lineDto.Unit,
                WastagePercent = lineDto.WastagePercent,
                Sequence = lineDto.Sequence,
                Notes = lineDto.Notes
            };
            _context.BOMLines.Add(line);
        }

        await _context.SaveChangesAsync();

        return await GetBOMByIdAsync(companyId, bomId) ?? throw new Exception("Failed to update BOM");
    }

    public async Task DeleteBOMAsync(Guid companyId, Guid bomId, Guid userId)
    {
        var bom = await _context.BOMs
            .FirstOrDefaultAsync(b => b.Id == bomId && b.CompanyId == companyId && !b.IsDeleted);

        if (bom == null)
            throw new KeyNotFoundException("BOM not found");

        bom.IsDeleted = true;
        bom.UpdatedBy = userId.ToString();
        bom.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }

    #endregion

    #region Work Centers

    public async Task<List<WorkCenterDto>> GetWorkCentersAsync(Guid companyId)
    {
        var workCenters = await _context.WorkCenters
            .Where(w => w.CompanyId == companyId && !w.IsDeleted)
            .OrderBy(w => w.Code)
            .ToListAsync();

        return workCenters.Select(MapToWorkCenterDto).ToList();
    }

    public async Task<WorkCenterDto?> GetWorkCenterByIdAsync(Guid companyId, Guid workCenterId)
    {
        var workCenter = await _context.WorkCenters
            .FirstOrDefaultAsync(w => w.Id == workCenterId && w.CompanyId == companyId && !w.IsDeleted);

        return workCenter != null ? MapToWorkCenterDto(workCenter) : null;
    }

    public async Task<WorkCenterDto> CreateWorkCenterAsync(Guid companyId, Guid userId, CreateWorkCenterDto dto)
    {
        var workCenter = new WorkCenter
        {
            CompanyId = companyId,
            Code = dto.Code,
            Name = dto.Name,
            Description = dto.Description,
            CostPerHour = dto.CostPerHour,
            CapacityPerDay = dto.CapacityPerDay,
            IsActive = true,
            CreatedBy = userId.ToString()
        };

        _context.WorkCenters.Add(workCenter);
        await _context.SaveChangesAsync();

        return MapToWorkCenterDto(workCenter);
    }

    public async Task<WorkCenterDto> UpdateWorkCenterAsync(Guid companyId, Guid workCenterId, Guid userId, UpdateWorkCenterDto dto)
    {
        var workCenter = await _context.WorkCenters
            .FirstOrDefaultAsync(w => w.Id == workCenterId && w.CompanyId == companyId && !w.IsDeleted);

        if (workCenter == null)
            throw new KeyNotFoundException("Work center not found");

        workCenter.Name = dto.Name;
        workCenter.Description = dto.Description;
        workCenter.CostPerHour = dto.CostPerHour;
        workCenter.CapacityPerDay = dto.CapacityPerDay;
        workCenter.IsActive = dto.IsActive;
        workCenter.UpdatedBy = userId.ToString();
        workCenter.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return MapToWorkCenterDto(workCenter);
    }

    #endregion

    #region Production Orders

    public async Task<List<ProductionOrderDto>> GetProductionOrdersAsync(Guid companyId, ProductionOrderFilterDto filter)
    {
        var query = _context.ProductionOrders
            .Include(p => p.Item)
            .Include(p => p.BOM)
            .Include(p => p.WorkCenter)
            .Where(p => p.CompanyId == companyId && !p.IsDeleted);

        if (!string.IsNullOrEmpty(filter.Search))
        {
            query = query.Where(p => 
                p.OrderNo.Contains(filter.Search) || 
                p.Item.Name.Contains(filter.Search));
        }

        if (filter.Status.HasValue)
        {
            query = query.Where(p => p.Status == filter.Status);
        }

        if (filter.WorkCenterId.HasValue)
        {
            query = query.Where(p => p.WorkCenterId == filter.WorkCenterId);
        }

        if (filter.StartDate.HasValue)
        {
            query = query.Where(p => p.PlannedStartDate >= filter.StartDate);
        }

        if (filter.EndDate.HasValue)
        {
            query = query.Where(p => p.PlannedEndDate <= filter.EndDate);
        }

        var orders = await query
            .OrderByDescending(p => p.CreatedAt)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        return orders.Select(MapToProductionOrderDto).ToList();
    }

    public async Task<ProductionOrderDto?> GetProductionOrderByIdAsync(Guid companyId, Guid orderId)
    {
        var order = await _context.ProductionOrders
            .Include(p => p.Item)
            .Include(p => p.BOM).ThenInclude(b => b.Lines).ThenInclude(l => l.Item)
            .Include(p => p.WorkCenter)
            .Include(p => p.MaterialConsumptions).ThenInclude(m => m.Item)
            .FirstOrDefaultAsync(p => p.Id == orderId && p.CompanyId == companyId && !p.IsDeleted);

        return order != null ? MapToProductionOrderDto(order) : null;
    }

    public async Task<ProductionOrderDto> CreateProductionOrderAsync(Guid companyId, Guid userId, CreateProductionOrderDto dto)
    {
        var orderNo = await GenerateProductionOrderNoAsync(companyId);

        var order = new ProductionOrder
        {
            CompanyId = companyId,
            OrderNo = orderNo,
            ItemId = dto.ItemId,
            BOMId = dto.BOMId,
            WorkCenterId = dto.WorkCenterId,
            PlannedQuantity = dto.PlannedQuantity,
            CompletedQuantity = 0,
            PlannedStartDate = dto.PlannedStartDate,
            PlannedEndDate = dto.PlannedEndDate,
            Priority = dto.Priority,
            Status = Domain.Enums.ProductionStatus.Draft,
            Notes = dto.Notes,
            CreatedBy = userId.ToString()
        };

        _context.ProductionOrders.Add(order);
        await _context.SaveChangesAsync();

        return await GetProductionOrderByIdAsync(companyId, order.Id) ?? throw new Exception("Failed to create production order");
    }

    public async Task<ProductionOrderDto> UpdateProductionOrderAsync(Guid companyId, Guid orderId, Guid userId, UpdateProductionOrderDto dto)
    {
        var order = await _context.ProductionOrders
            .FirstOrDefaultAsync(p => p.Id == orderId && p.CompanyId == companyId && !p.IsDeleted);

        if (order == null)
            throw new KeyNotFoundException("Production order not found");

        if (order.Status == Domain.Enums.ProductionStatus.Completed || order.Status == Domain.Enums.ProductionStatus.Cancelled)
            throw new InvalidOperationException("Cannot update completed or cancelled production order");

        order.WorkCenterId = dto.WorkCenterId;
        order.PlannedQuantity = dto.PlannedQuantity;
        order.PlannedStartDate = dto.PlannedStartDate;
        order.PlannedEndDate = dto.PlannedEndDate;
        order.Priority = dto.Priority;
        order.Notes = dto.Notes;
        order.UpdatedBy = userId.ToString();
        order.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetProductionOrderByIdAsync(companyId, orderId) ?? throw new Exception("Failed to update production order");
    }

    public async Task<ProductionOrderDto> StartProductionAsync(Guid companyId, Guid orderId, Guid userId)
    {
        var order = await _context.ProductionOrders
            .FirstOrDefaultAsync(p => p.Id == orderId && p.CompanyId == companyId && !p.IsDeleted);

        if (order == null)
            throw new KeyNotFoundException("Production order not found");

        if (order.Status != Domain.Enums.ProductionStatus.Draft && order.Status != Domain.Enums.ProductionStatus.Planned)
            throw new InvalidOperationException("Production order cannot be started");

        order.Status = Domain.Enums.ProductionStatus.InProgress;
        order.ActualStartDate = DateTime.UtcNow;
        order.UpdatedBy = userId.ToString();
        order.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetProductionOrderByIdAsync(companyId, orderId) ?? throw new Exception("Failed to start production");
    }

    public async Task<ProductionOrderDto> RecordProductionAsync(Guid companyId, Guid orderId, Guid userId, RecordProductionDto dto)
    {
        var order = await _context.ProductionOrders
            .FirstOrDefaultAsync(p => p.Id == orderId && p.CompanyId == companyId && !p.IsDeleted);

        if (order == null)
            throw new KeyNotFoundException("Production order not found");

        if (order.Status != Domain.Enums.ProductionStatus.InProgress)
            throw new InvalidOperationException("Production order is not in progress");

        order.CompletedQuantity += dto.CompletedQuantity;
        order.ScrapQuantity += dto.ScrapQuantity;
        order.UpdatedBy = userId.ToString();
        order.UpdatedAt = DateTime.UtcNow;

        // Record material consumption
        foreach (var material in dto.MaterialsConsumed)
        {
            var consumption = new MaterialConsumption
            {
                ProductionOrderId = order.Id,
                ItemId = material.ItemId,
                PlannedQuantity = material.PlannedQuantity,
                ActualQuantity = material.ActualQuantity,
                Unit = material.Unit,
                ConsumedDate = DateTime.UtcNow,
                CreatedBy = userId.ToString()
            };
            _context.MaterialConsumptions.Add(consumption);
        }

        await _context.SaveChangesAsync();

        return await GetProductionOrderByIdAsync(companyId, orderId) ?? throw new Exception("Failed to record production");
    }

    public async Task<ProductionOrderDto> CompleteProductionAsync(Guid companyId, Guid orderId, Guid userId)
    {
        var order = await _context.ProductionOrders
            .FirstOrDefaultAsync(p => p.Id == orderId && p.CompanyId == companyId && !p.IsDeleted);

        if (order == null)
            throw new KeyNotFoundException("Production order not found");

        if (order.Status != Domain.Enums.ProductionStatus.InProgress)
            throw new InvalidOperationException("Production order is not in progress");

        order.Status = Domain.Enums.ProductionStatus.Completed;
        order.ActualEndDate = DateTime.UtcNow;
        order.UpdatedBy = userId.ToString();
        order.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetProductionOrderByIdAsync(companyId, orderId) ?? throw new Exception("Failed to complete production");
    }

    public async Task CancelProductionOrderAsync(Guid companyId, Guid orderId, Guid userId, string reason)
    {
        var order = await _context.ProductionOrders
            .FirstOrDefaultAsync(p => p.Id == orderId && p.CompanyId == companyId && !p.IsDeleted);

        if (order == null)
            throw new KeyNotFoundException("Production order not found");

        if (order.Status == Domain.Enums.ProductionStatus.Completed)
            throw new InvalidOperationException("Cannot cancel completed production order");

        order.Status = Domain.Enums.ProductionStatus.Cancelled;
        order.Notes = $"{order.Notes}\n[Cancelled: {reason}]";
        order.UpdatedBy = userId.ToString();
        order.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }

    #endregion

    #region Private Methods

    private async Task<string> GenerateBOMNoAsync(Guid companyId)
    {
        var year = DateTime.UtcNow.Year;
        var lastBOM = await _context.BOMs
            .Where(b => b.CompanyId == companyId && b.BOMNo.StartsWith($"BOM-{year}"))
            .OrderByDescending(b => b.BOMNo)
            .FirstOrDefaultAsync();

        int sequence = 1;
        if (lastBOM != null)
        {
            var parts = lastBOM.BOMNo.Split('-');
            if (parts.Length >= 3 && int.TryParse(parts[2], out int lastSeq))
            {
                sequence = lastSeq + 1;
            }
        }

        return $"BOM-{year}-{sequence:D4}";
    }

    private async Task<string> GenerateProductionOrderNoAsync(Guid companyId)
    {
        var year = DateTime.UtcNow.Year;
        var lastOrder = await _context.ProductionOrders
            .Where(p => p.CompanyId == companyId && p.OrderNo.StartsWith($"PO-{year}"))
            .OrderByDescending(p => p.OrderNo)
            .FirstOrDefaultAsync();

        int sequence = 1;
        if (lastOrder != null)
        {
            var parts = lastOrder.OrderNo.Split('-');
            if (parts.Length >= 3 && int.TryParse(parts[2], out int lastSeq))
            {
                sequence = lastSeq + 1;
            }
        }

        return $"PO-{year}-{sequence:D4}";
    }

    private static BOMDto MapToBOMDto(BOM bom)
    {
        return new BOMDto
        {
            Id = bom.Id,
            BOMNo = bom.BOMNo,
            ItemId = bom.ItemId,
            ItemCode = bom.Item?.Code ?? "",
            ItemName = bom.Item?.Name ?? "",
            Quantity = bom.Quantity,
            Description = bom.Description,
            IsActive = bom.IsActive,
            Lines = bom.Lines?.Select(l => new BOMLineDto
            {
                Id = l.Id,
                ItemId = l.ItemId,
                ItemCode = l.Item?.Code ?? "",
                ItemName = l.Item?.Name ?? "",
                Quantity = l.Quantity,
                Unit = l.Unit,
                WastagePercent = l.WastagePercent,
                Sequence = l.Sequence,
                Notes = l.Notes
            }).OrderBy(l => l.Sequence).ToList() ?? new List<BOMLineDto>(),
            CreatedAt = bom.CreatedAt
        };
    }

    private static WorkCenterDto MapToWorkCenterDto(WorkCenter workCenter)
    {
        return new WorkCenterDto
        {
            Id = workCenter.Id,
            Code = workCenter.Code,
            Name = workCenter.Name,
            Description = workCenter.Description,
            CostPerHour = workCenter.CostPerHour,
            CapacityPerDay = workCenter.CapacityPerDay,
            IsActive = workCenter.IsActive
        };
    }

    private static ProductionOrderDto MapToProductionOrderDto(ProductionOrder order)
    {
        var progress = order.PlannedQuantity > 0 
            ? Math.Round((decimal)order.CompletedQuantity / order.PlannedQuantity * 100, 2) 
            : 0;

        return new ProductionOrderDto
        {
            Id = order.Id,
            OrderNo = order.OrderNo,
            ItemId = order.ItemId,
            ItemCode = order.Item?.Code ?? "",
            ItemName = order.Item?.Name ?? "",
            BOMId = order.BOMId,
            BOMNo = order.BOM?.BOMNo ?? "",
            WorkCenterId = order.WorkCenterId,
            WorkCenterName = order.WorkCenter?.Name ?? "",
            PlannedQuantity = order.PlannedQuantity,
            CompletedQuantity = order.CompletedQuantity,
            ScrapQuantity = order.ScrapQuantity,
            PlannedStartDate = order.PlannedStartDate,
            PlannedEndDate = order.PlannedEndDate,
            ActualStartDate = order.ActualStartDate,
            ActualEndDate = order.ActualEndDate,
            Priority = order.Priority,
            Status = order.Status,
            Progress = progress,
            Notes = order.Notes,
            CreatedAt = order.CreatedAt
        };
    }

    #endregion
}
