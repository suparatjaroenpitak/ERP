using Microsoft.EntityFrameworkCore;
using ERP.Application.DTOs.Common;
using ERP.Application.DTOs.Inventory;
using ERP.Application.Interfaces;
using ERP.Domain.Entities;
using ERP.Domain.Enums;
using ERP.Infrastructure.Data;

namespace ERP.Infrastructure.Services;

public class InventoryService : IInventoryService
{
    private readonly ERPDbContext _context;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTimeService _dateTime;

    public InventoryService(ERPDbContext context, ICurrentUserService currentUser, IDateTimeService dateTime)
    {
        _context = context;
        _currentUser = currentUser;
        _dateTime = dateTime;
    }

    private Guid CompanyId => _currentUser.CompanyId ?? throw new UnauthorizedAccessException("Company ID not found");

    #region Items

    public async Task<ApiResponse<ItemDto>> GetItemByIdAsync(Guid id)
    {
        var item = await _context.Items
            .Include(i => i.Category)
            .Where(i => i.CompanyId == CompanyId && i.Id == id)
            .Select(i => new ItemDto
            {
                Id = i.Id,
                Code = i.Code,
                Name = i.Name,
                NameTh = i.NameTh,
                Description = i.Description,
                CategoryId = i.CategoryId,
                CategoryName = i.Category != null ? i.Category.Name : null,
                ItemType = i.ItemType.ToString(),
                BaseUnit = i.BaseUnit,
                PurchaseUnit = i.PurchaseUnit,
                SalesUnit = i.SalesUnit,
                CostPrice = i.CostPrice,
                SalesPrice = i.SalesPrice,
                MinimumStock = i.MinimumStock,
                ReorderPoint = i.ReorderPoint,
                LeadTimeDays = i.LeadTimeDays,
                IsActive = i.IsActive
            })
            .FirstOrDefaultAsync();

        if (item == null)
        {
            return ApiResponse<ItemDto>.Fail("ไม่พบสินค้า", "Item not found");
        }

        return ApiResponse<ItemDto>.Ok(item);
    }

    public async Task<ApiResponse<PagedResult<ItemDto>>> GetItemsAsync(ItemFilterDto filter)
    {
        var query = _context.Items
            .Include(i => i.Category)
            .Where(i => i.CompanyId == CompanyId);

        if (!string.IsNullOrEmpty(filter.SearchTerm))
        {
            var searchLower = filter.SearchTerm.ToLower();
            query = query.Where(i => i.Code.ToLower().Contains(searchLower) ||
                                     i.Name.ToLower().Contains(searchLower) ||
                                     (i.NameTh != null && i.NameTh.ToLower().Contains(searchLower)));
        }

        if (filter.CategoryId.HasValue)
        {
            query = query.Where(i => i.CategoryId == filter.CategoryId.Value);
        }

        if (filter.IsActive.HasValue)
        {
            query = query.Where(i => i.IsActive == filter.IsActive.Value);
        }

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderBy(i => i.Code)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(i => new ItemDto
            {
                Id = i.Id,
                Code = i.Code,
                Name = i.Name,
                NameTh = i.NameTh,
                Description = i.Description,
                CategoryId = i.CategoryId,
                CategoryName = i.Category != null ? i.Category.Name : null,
                ItemType = i.ItemType.ToString(),
                BaseUnit = i.BaseUnit,
                CostPrice = i.CostPrice,
                SalesPrice = i.SalesPrice,
                MinimumStock = i.MinimumStock,
                ReorderPoint = i.ReorderPoint,
                IsActive = i.IsActive
            })
            .ToListAsync();

        return ApiResponse<PagedResult<ItemDto>>.Ok(new PagedResult<ItemDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        });
    }

    public async Task<ApiResponse<ItemDto>> CreateItemAsync(CreateItemDto dto)
    {
        if (await _context.Items.AnyAsync(i => i.CompanyId == CompanyId && i.Code.ToLower() == dto.Code.ToLower()))
        {
            return ApiResponse<ItemDto>.Fail("รหัสสินค้าซ้ำ", "Item code already exists");
        }

        var item = new Item
        {
            Id = Guid.NewGuid(),
            CompanyId = CompanyId,
            Code = dto.Code,
            Name = dto.Name,
            NameTh = dto.NameTh,
            Description = dto.Description,
            CategoryId = dto.CategoryId,
            ItemType = Enum.Parse<ItemType>(dto.ItemType),
            BaseUnit = dto.BaseUnit,
            PurchaseUnit = dto.PurchaseUnit ?? dto.BaseUnit,
            SalesUnit = dto.SalesUnit ?? dto.BaseUnit,
            CostPrice = dto.CostPrice,
            SalesPrice = dto.SalesPrice,
            MinimumStock = dto.MinimumStock,
            ReorderPoint = dto.ReorderPoint,
            LeadTimeDays = dto.LeadTimeDays,
            IsActive = true,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.Items.Add(item);
        await _context.SaveChangesAsync();

        return await GetItemByIdAsync(item.Id);
    }

    public async Task<ApiResponse<ItemDto>> UpdateItemAsync(Guid id, UpdateItemDto dto)
    {
        var item = await _context.Items.FirstOrDefaultAsync(i => i.CompanyId == CompanyId && i.Id == id);

        if (item == null)
        {
            return ApiResponse<ItemDto>.Fail("ไม่พบสินค้า", "Item not found");
        }

        item.Name = dto.Name;
        item.NameTh = dto.NameTh;
        item.Description = dto.Description;
        item.CategoryId = dto.CategoryId;
        item.ItemType = Enum.Parse<ItemType>(dto.ItemType);
        item.BaseUnit = dto.BaseUnit;
        item.PurchaseUnit = dto.PurchaseUnit ?? dto.BaseUnit;
        item.SalesUnit = dto.SalesUnit ?? dto.BaseUnit;
        item.CostPrice = dto.CostPrice;
        item.SalesPrice = dto.SalesPrice;
        item.MinimumStock = dto.MinimumStock;
        item.ReorderPoint = dto.ReorderPoint;
        item.LeadTimeDays = dto.LeadTimeDays;
        item.IsActive = dto.IsActive;
        item.UpdatedAt = _dateTime.UtcNow;
        item.UpdatedBy = _currentUser.UserId;

        await _context.SaveChangesAsync();

        return await GetItemByIdAsync(id);
    }

    public async Task<ApiResponse<bool>> DeleteItemAsync(Guid id)
    {
        var item = await _context.Items.FirstOrDefaultAsync(i => i.CompanyId == CompanyId && i.Id == id);

        if (item == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบสินค้า", "Item not found");
        }

        // Check if item has transactions
        if (await _context.StockTransactions.AnyAsync(st => st.ItemId == id))
        {
            return ApiResponse<bool>.Fail("ไม่สามารถลบสินค้าที่มีการเคลื่อนไหว", "Cannot delete item with transactions");
        }

        _context.Items.Remove(item);
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "ลบสินค้าสำเร็จ", "Item deleted successfully");
    }

    #endregion

    #region Item Categories

    public async Task<ApiResponse<List<ItemCategoryDto>>> GetItemCategoriesAsync()
    {
        var categories = await _context.ItemCategories
            .Where(c => c.CompanyId == CompanyId)
            .OrderBy(c => c.Code)
            .Select(c => new ItemCategoryDto
            {
                Id = c.Id,
                Code = c.Code,
                Name = c.Name,
                NameTh = c.NameTh,
                ParentCategoryId = c.ParentCategoryId,
                IsActive = c.IsActive
            })
            .ToListAsync();

        return ApiResponse<List<ItemCategoryDto>>.Ok(categories);
    }

    public async Task<ApiResponse<ItemCategoryDto>> CreateItemCategoryAsync(CreateItemCategoryDto dto)
    {
        if (await _context.ItemCategories.AnyAsync(c => c.CompanyId == CompanyId && c.Code.ToLower() == dto.Code.ToLower()))
        {
            return ApiResponse<ItemCategoryDto>.Fail("รหัสหมวดหมู่ซ้ำ", "Category code already exists");
        }

        var category = new ItemCategory
        {
            Id = Guid.NewGuid(),
            CompanyId = CompanyId,
            Code = dto.Code,
            Name = dto.Name,
            NameTh = dto.NameTh,
            ParentCategoryId = dto.ParentCategoryId,
            IsActive = true,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.ItemCategories.Add(category);
        await _context.SaveChangesAsync();

        return ApiResponse<ItemCategoryDto>.Ok(new ItemCategoryDto
        {
            Id = category.Id,
            Code = category.Code,
            Name = category.Name,
            NameTh = category.NameTh,
            ParentCategoryId = category.ParentCategoryId,
            IsActive = category.IsActive
        });
    }

    public async Task<ApiResponse<ItemCategoryDto>> UpdateItemCategoryAsync(Guid id, UpdateItemCategoryDto dto)
    {
        var category = await _context.ItemCategories.FirstOrDefaultAsync(c => c.CompanyId == CompanyId && c.Id == id);

        if (category == null)
        {
            return ApiResponse<ItemCategoryDto>.Fail("ไม่พบหมวดหมู่", "Category not found");
        }

        category.Name = dto.Name;
        category.NameTh = dto.NameTh;
        category.ParentCategoryId = dto.ParentCategoryId;
        category.IsActive = dto.IsActive;
        category.UpdatedAt = _dateTime.UtcNow;
        category.UpdatedBy = _currentUser.UserId;

        await _context.SaveChangesAsync();

        return ApiResponse<ItemCategoryDto>.Ok(new ItemCategoryDto
        {
            Id = category.Id,
            Code = category.Code,
            Name = category.Name,
            NameTh = category.NameTh,
            ParentCategoryId = category.ParentCategoryId,
            IsActive = category.IsActive
        });
    }

    public async Task<ApiResponse<bool>> DeleteItemCategoryAsync(Guid id)
    {
        var category = await _context.ItemCategories.FirstOrDefaultAsync(c => c.CompanyId == CompanyId && c.Id == id);

        if (category == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบหมวดหมู่", "Category not found");
        }

        if (await _context.Items.AnyAsync(i => i.CategoryId == id))
        {
            return ApiResponse<bool>.Fail("ไม่สามารถลบหมวดหมู่ที่มีสินค้า", "Cannot delete category with items");
        }

        _context.ItemCategories.Remove(category);
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "ลบหมวดหมู่สำเร็จ", "Category deleted successfully");
    }

    #endregion

    #region Warehouses

    public async Task<ApiResponse<WarehouseDto>> GetWarehouseByIdAsync(Guid id)
    {
        var warehouse = await _context.Warehouses
            .Where(w => w.CompanyId == CompanyId && w.Id == id)
            .Select(w => new WarehouseDto
            {
                Id = w.Id,
                Code = w.Code,
                Name = w.Name,
                NameTh = w.NameTh,
                Address = w.Address,
                IsActive = w.IsActive
            })
            .FirstOrDefaultAsync();

        if (warehouse == null)
        {
            return ApiResponse<WarehouseDto>.Fail("ไม่พบคลังสินค้า", "Warehouse not found");
        }

        return ApiResponse<WarehouseDto>.Ok(warehouse);
    }

    public async Task<ApiResponse<List<WarehouseDto>>> GetWarehousesAsync()
    {
        var warehouses = await _context.Warehouses
            .Where(w => w.CompanyId == CompanyId)
            .OrderBy(w => w.Code)
            .Select(w => new WarehouseDto
            {
                Id = w.Id,
                Code = w.Code,
                Name = w.Name,
                NameTh = w.NameTh,
                Address = w.Address,
                IsActive = w.IsActive
            })
            .ToListAsync();

        return ApiResponse<List<WarehouseDto>>.Ok(warehouses);
    }

    public async Task<ApiResponse<WarehouseDto>> CreateWarehouseAsync(CreateWarehouseDto dto)
    {
        if (await _context.Warehouses.AnyAsync(w => w.CompanyId == CompanyId && w.Code.ToLower() == dto.Code.ToLower()))
        {
            return ApiResponse<WarehouseDto>.Fail("รหัสคลังซ้ำ", "Warehouse code already exists");
        }

        var warehouse = new Warehouse
        {
            Id = Guid.NewGuid(),
            CompanyId = CompanyId,
            Code = dto.Code,
            Name = dto.Name,
            NameTh = dto.NameTh,
            Address = dto.Address,
            IsActive = true,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.Warehouses.Add(warehouse);
        await _context.SaveChangesAsync();

        return await GetWarehouseByIdAsync(warehouse.Id);
    }

    public async Task<ApiResponse<WarehouseDto>> UpdateWarehouseAsync(Guid id, UpdateWarehouseDto dto)
    {
        var warehouse = await _context.Warehouses.FirstOrDefaultAsync(w => w.CompanyId == CompanyId && w.Id == id);

        if (warehouse == null)
        {
            return ApiResponse<WarehouseDto>.Fail("ไม่พบคลังสินค้า", "Warehouse not found");
        }

        warehouse.Name = dto.Name;
        warehouse.NameTh = dto.NameTh;
        warehouse.Address = dto.Address;
        warehouse.IsActive = dto.IsActive;
        warehouse.UpdatedAt = _dateTime.UtcNow;
        warehouse.UpdatedBy = _currentUser.UserId;

        await _context.SaveChangesAsync();

        return await GetWarehouseByIdAsync(id);
    }

    public async Task<ApiResponse<bool>> DeleteWarehouseAsync(Guid id)
    {
        var warehouse = await _context.Warehouses.FirstOrDefaultAsync(w => w.CompanyId == CompanyId && w.Id == id);

        if (warehouse == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบคลังสินค้า", "Warehouse not found");
        }

        if (await _context.StockTransactions.AnyAsync(st => st.WarehouseId == id))
        {
            return ApiResponse<bool>.Fail("ไม่สามารถลบคลังที่มีการเคลื่อนไหว", "Cannot delete warehouse with transactions");
        }

        _context.Warehouses.Remove(warehouse);
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "ลบคลังสินค้าสำเร็จ", "Warehouse deleted successfully");
    }

    #endregion

    #region Locations

    public async Task<ApiResponse<LocationDto>> GetLocationByIdAsync(Guid id)
    {
        var location = await _context.WarehouseLocations
            .Include(l => l.Warehouse)
            .Where(l => l.Warehouse.CompanyId == CompanyId && l.Id == id)
            .Select(l => new LocationDto
            {
                Id = l.Id,
                Code = l.Code,
                Name = l.Name,
                WarehouseId = l.WarehouseId,
                WarehouseName = l.Warehouse.Name,
                IsActive = l.IsActive
            })
            .FirstOrDefaultAsync();

        if (location == null)
        {
            return ApiResponse<LocationDto>.Fail("ไม่พบตำแหน่ง", "Location not found");
        }

        return ApiResponse<LocationDto>.Ok(location);
    }

    public async Task<ApiResponse<List<LocationDto>>> GetLocationsByWarehouseAsync(Guid warehouseId)
    {
        var locations = await _context.WarehouseLocations
            .Include(l => l.Warehouse)
            .Where(l => l.Warehouse.CompanyId == CompanyId && l.WarehouseId == warehouseId)
            .OrderBy(l => l.Code)
            .Select(l => new LocationDto
            {
                Id = l.Id,
                Code = l.Code,
                Name = l.Name,
                WarehouseId = l.WarehouseId,
                WarehouseName = l.Warehouse.Name,
                IsActive = l.IsActive
            })
            .ToListAsync();

        return ApiResponse<List<LocationDto>>.Ok(locations);
    }

    public async Task<ApiResponse<LocationDto>> CreateLocationAsync(CreateLocationDto dto)
    {
        var warehouse = await _context.Warehouses.FirstOrDefaultAsync(w => w.CompanyId == CompanyId && w.Id == dto.WarehouseId);
        if (warehouse == null)
        {
            return ApiResponse<LocationDto>.Fail("ไม่พบคลังสินค้า", "Warehouse not found");
        }

        var location = new WarehouseLocation
        {
            Id = Guid.NewGuid(),
            WarehouseId = dto.WarehouseId,
            Code = dto.Code,
            Name = dto.Name,
            IsActive = true,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.WarehouseLocations.Add(location);
        await _context.SaveChangesAsync();

        return await GetLocationByIdAsync(location.Id);
    }

    public async Task<ApiResponse<LocationDto>> UpdateLocationAsync(Guid id, UpdateLocationDto dto)
    {
        var location = await _context.WarehouseLocations
            .Include(l => l.Warehouse)
            .FirstOrDefaultAsync(l => l.Warehouse.CompanyId == CompanyId && l.Id == id);

        if (location == null)
        {
            return ApiResponse<LocationDto>.Fail("ไม่พบตำแหน่ง", "Location not found");
        }

        location.Name = dto.Name;
        location.IsActive = dto.IsActive;
        location.UpdatedAt = _dateTime.UtcNow;
        location.UpdatedBy = _currentUser.UserId;

        await _context.SaveChangesAsync();

        return await GetLocationByIdAsync(id);
    }

    public async Task<ApiResponse<bool>> DeleteLocationAsync(Guid id)
    {
        var location = await _context.WarehouseLocations
            .Include(l => l.Warehouse)
            .FirstOrDefaultAsync(l => l.Warehouse.CompanyId == CompanyId && l.Id == id);

        if (location == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบตำแหน่ง", "Location not found");
        }

        _context.WarehouseLocations.Remove(location);
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "ลบตำแหน่งสำเร็จ", "Location deleted successfully");
    }

    #endregion

    #region Stock Management

    public async Task<ApiResponse<StockBalanceDto>> GetStockBalanceAsync(Guid itemId, Guid? warehouseId = null)
    {
        var item = await _context.Items.FirstOrDefaultAsync(i => i.CompanyId == CompanyId && i.Id == itemId);
        if (item == null)
        {
            return ApiResponse<StockBalanceDto>.Fail("ไม่พบสินค้า", "Item not found");
        }

        var query = _context.StockTransactions
            .Where(st => st.ItemId == itemId && st.Item.CompanyId == CompanyId);

        if (warehouseId.HasValue)
        {
            query = query.Where(st => st.WarehouseId == warehouseId.Value);
        }

        var onHandQty = await query.SumAsync(st => st.Quantity);

        var balance = new StockBalanceDto
        {
            ItemId = itemId,
            ItemCode = item.Code,
            ItemName = item.Name,
            WarehouseId = warehouseId,
            OnHandQty = onHandQty,
            ReservedQty = 0, // TODO: Calculate from sales orders
            AvailableQty = onHandQty, // TODO: Subtract reserved
            ReorderPoint = item.ReorderPoint,
            Unit = item.BaseUnit
        };

        if (warehouseId.HasValue)
        {
            var warehouse = await _context.Warehouses.FindAsync(warehouseId.Value);
            balance.WarehouseName = warehouse?.Name;
        }

        return ApiResponse<StockBalanceDto>.Ok(balance);
    }

    public async Task<ApiResponse<List<StockBalanceDto>>> GetLowStockItemsAsync()
    {
        var lowStockItems = await _context.Items
            .Where(i => i.CompanyId == CompanyId && i.IsActive)
            .Select(i => new
            {
                Item = i,
                OnHandQty = _context.StockTransactions
                    .Where(st => st.ItemId == i.Id)
                    .Sum(st => st.Quantity)
            })
            .Where(x => x.OnHandQty <= x.Item.ReorderPoint)
            .Select(x => new StockBalanceDto
            {
                ItemId = x.Item.Id,
                ItemCode = x.Item.Code,
                ItemName = x.Item.Name,
                OnHandQty = x.OnHandQty,
                ReorderPoint = x.Item.ReorderPoint,
                Unit = x.Item.BaseUnit
            })
            .ToListAsync();

        return ApiResponse<List<StockBalanceDto>>.Ok(lowStockItems);
    }

    public async Task<ApiResponse<List<StockTransactionDto>>> GetStockTransactionsAsync(Guid itemId, DateTime? fromDate = null, DateTime? toDate = null)
    {
        var query = _context.StockTransactions
            .Include(st => st.Item)
            .Include(st => st.Warehouse)
            .Where(st => st.ItemId == itemId && st.Item.CompanyId == CompanyId);

        if (fromDate.HasValue)
        {
            query = query.Where(st => st.TransactionDate >= fromDate.Value);
        }

        if (toDate.HasValue)
        {
            query = query.Where(st => st.TransactionDate <= toDate.Value);
        }

        var transactions = await query
            .OrderByDescending(st => st.TransactionDate)
            .Select(st => new StockTransactionDto
            {
                Id = st.Id,
                TransactionNo = st.TransactionNo,
                TransactionDate = st.TransactionDate,
                TransactionType = st.TransactionType.ToString(),
                ItemId = st.ItemId,
                ItemCode = st.Item.Code,
                ItemName = st.Item.Name,
                WarehouseId = st.WarehouseId,
                WarehouseName = st.Warehouse.Name,
                Quantity = st.Quantity,
                Unit = st.Unit,
                UnitCost = st.UnitCost,
                LotNumber = st.LotNumber,
                Notes = st.Notes
            })
            .ToListAsync();

        return ApiResponse<List<StockTransactionDto>>.Ok(transactions);
    }

    #endregion

    #region Stock Transactions

    public async Task<ApiResponse<StockTransactionDto>> CreateStockReceiptAsync(CreateStockTransactionDto dto)
    {
        var transactionNo = await GenerateTransactionNumberAsync("RCV");

        var transaction = new StockTransaction
        {
            Id = Guid.NewGuid(),
            TransactionNo = transactionNo,
            TransactionDate = _dateTime.UtcNow,
            TransactionType = StockTransactionType.Receipt,
            ItemId = dto.ItemId,
            WarehouseId = dto.WarehouseId,
            LocationId = dto.LocationId,
            Quantity = Math.Abs(dto.Quantity),
            Unit = (await _context.Items.FindAsync(dto.ItemId))?.BaseUnit ?? "PCS",
            LotNumber = dto.LotNumber,
            Notes = dto.Notes,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.StockTransactions.Add(transaction);
        await _context.SaveChangesAsync();

        return await GetStockTransactionAsync(transaction.Id);
    }

    public async Task<ApiResponse<StockTransactionDto>> CreateStockIssueAsync(CreateStockTransactionDto dto)
    {
        // Check stock availability
        var currentStock = await _context.StockTransactions
            .Where(st => st.ItemId == dto.ItemId && st.WarehouseId == dto.WarehouseId)
            .SumAsync(st => st.Quantity);

        if (currentStock < dto.Quantity)
        {
            return ApiResponse<StockTransactionDto>.Fail("สินค้าไม่เพียงพอ", "Insufficient stock");
        }

        var transactionNo = await GenerateTransactionNumberAsync("ISS");

        var transaction = new StockTransaction
        {
            Id = Guid.NewGuid(),
            TransactionNo = transactionNo,
            TransactionDate = _dateTime.UtcNow,
            TransactionType = StockTransactionType.Issue,
            ItemId = dto.ItemId,
            WarehouseId = dto.WarehouseId,
            LocationId = dto.LocationId,
            Quantity = -Math.Abs(dto.Quantity), // Negative for issue
            Unit = (await _context.Items.FindAsync(dto.ItemId))?.BaseUnit ?? "PCS",
            LotNumber = dto.LotNumber,
            Notes = dto.Notes,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.StockTransactions.Add(transaction);
        await _context.SaveChangesAsync();

        return await GetStockTransactionAsync(transaction.Id);
    }

    public async Task<ApiResponse<StockTransactionDto>> CreateStockTransferAsync(CreateStockTransferDto dto)
    {
        // Check stock availability
        var currentStock = await _context.StockTransactions
            .Where(st => st.ItemId == dto.ItemId && st.WarehouseId == dto.FromWarehouseId)
            .SumAsync(st => st.Quantity);

        if (currentStock < dto.Quantity)
        {
            return ApiResponse<StockTransactionDto>.Fail("สินค้าไม่เพียงพอ", "Insufficient stock");
        }

        var transactionNo = await GenerateTransactionNumberAsync("TRF");
        var item = await _context.Items.FindAsync(dto.ItemId);

        // Issue from source warehouse
        var issueTransaction = new StockTransaction
        {
            Id = Guid.NewGuid(),
            TransactionNo = transactionNo + "-OUT",
            TransactionDate = _dateTime.UtcNow,
            TransactionType = StockTransactionType.TransferOut,
            ItemId = dto.ItemId,
            WarehouseId = dto.FromWarehouseId,
            LocationId = dto.FromLocationId,
            Quantity = -Math.Abs(dto.Quantity),
            Unit = item?.BaseUnit ?? "PCS",
            LotNumber = dto.LotNumber,
            Notes = dto.Notes,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        // Receipt to destination warehouse
        var receiptTransaction = new StockTransaction
        {
            Id = Guid.NewGuid(),
            TransactionNo = transactionNo + "-IN",
            TransactionDate = _dateTime.UtcNow,
            TransactionType = StockTransactionType.TransferIn,
            ItemId = dto.ItemId,
            WarehouseId = dto.ToWarehouseId,
            LocationId = dto.ToLocationId,
            Quantity = Math.Abs(dto.Quantity),
            Unit = item?.BaseUnit ?? "PCS",
            LotNumber = dto.LotNumber,
            Notes = dto.Notes,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.StockTransactions.AddRange(issueTransaction, receiptTransaction);
        await _context.SaveChangesAsync();

        return await GetStockTransactionAsync(receiptTransaction.Id);
    }

    public async Task<ApiResponse<StockTransactionDto>> CreateStockAdjustmentAsync(CreateStockAdjustmentDto dto)
    {
        var currentStock = await _context.StockTransactions
            .Where(st => st.ItemId == dto.ItemId && st.WarehouseId == dto.WarehouseId)
            .SumAsync(st => st.Quantity);

        var adjustmentQty = dto.NewQuantity - currentStock;

        if (adjustmentQty == 0)
        {
            return ApiResponse<StockTransactionDto>.Fail("ไม่มีการเปลี่ยนแปลง", "No adjustment needed");
        }

        var transactionNo = await GenerateTransactionNumberAsync("ADJ");

        var transaction = new StockTransaction
        {
            Id = Guid.NewGuid(),
            TransactionNo = transactionNo,
            TransactionDate = _dateTime.UtcNow,
            TransactionType = adjustmentQty > 0 ? StockTransactionType.AdjustmentIn : StockTransactionType.AdjustmentOut,
            ItemId = dto.ItemId,
            WarehouseId = dto.WarehouseId,
            LocationId = dto.LocationId,
            Quantity = adjustmentQty,
            Unit = (await _context.Items.FindAsync(dto.ItemId))?.BaseUnit ?? "PCS",
            Notes = $"{dto.Reason}: {dto.Notes}",
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.StockTransactions.Add(transaction);
        await _context.SaveChangesAsync();

        return await GetStockTransactionAsync(transaction.Id);
    }

    #endregion

    #region Stock Count

    public Task<ApiResponse<StockCountDto>> CreateStockCountAsync(CreateStockCountDto dto)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<StockCountDto>> UpdateStockCountAsync(Guid id, UpdateStockCountDto dto)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<bool>> ApproveStockCountAsync(Guid id)
    {
        throw new NotImplementedException();
    }

    #endregion

    #region Helper Methods

    private async Task<StockTransactionDto> GetStockTransactionAsync(Guid id)
    {
        var transaction = await _context.StockTransactions
            .Include(st => st.Item)
            .Include(st => st.Warehouse)
            .FirstOrDefaultAsync(st => st.Id == id);

        return new StockTransactionDto
        {
            Id = transaction!.Id,
            TransactionNo = transaction.TransactionNo,
            TransactionDate = transaction.TransactionDate,
            TransactionType = transaction.TransactionType.ToString(),
            ItemId = transaction.ItemId,
            ItemCode = transaction.Item.Code,
            ItemName = transaction.Item.Name,
            WarehouseId = transaction.WarehouseId,
            WarehouseName = transaction.Warehouse.Name,
            Quantity = transaction.Quantity,
            Unit = transaction.Unit,
            UnitCost = transaction.UnitCost,
            LotNumber = transaction.LotNumber,
            Notes = transaction.Notes
        };
    }

    private async Task<string> GenerateTransactionNumberAsync(string prefix)
    {
        var today = _dateTime.UtcNow;
        var dateStr = today.ToString("yyyyMMdd");
        var pattern = $"{prefix}{dateStr}%";

        var lastNumber = await _context.StockTransactions
            .Where(t => Microsoft.EntityFrameworkCore.EF.Functions.Like(t.TransactionNo, pattern))
            .Select(t => t.TransactionNo)
            .OrderByDescending(n => n)
            .FirstOrDefaultAsync();

        int sequence = 1;
        if (!string.IsNullOrEmpty(lastNumber))
        {
            var lastSeq = lastNumber.Substring(prefix.Length + 8);
            if (int.TryParse(lastSeq.Split('-')[0], out var parsed))
            {
                sequence = parsed + 1;
            }
        }

        return $"{prefix}{dateStr}{sequence:D4}";
    }

    #endregion
}
