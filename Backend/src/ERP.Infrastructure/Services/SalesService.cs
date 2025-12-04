using Microsoft.EntityFrameworkCore;
using ERP.Application.DTOs.Common;
using ERP.Application.DTOs.Sales;
using ERP.Application.Interfaces;
using ERP.Domain.Entities;
using ERP.Domain.Enums;
using ERP.Infrastructure.Data;

namespace ERP.Infrastructure.Services;

public class SalesService : ISalesService
{
    private readonly ERPDbContext _context;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTimeService _dateTime;

    public SalesService(ERPDbContext context, ICurrentUserService currentUser, IDateTimeService dateTime)
    {
        _context = context;
        _currentUser = currentUser;
        _dateTime = dateTime;
    }

    private Guid CompanyId => _currentUser.CompanyId ?? throw new UnauthorizedAccessException("Company ID not found");

    #region Customers

    public async Task<ApiResponse<CustomerDto>> GetCustomerByIdAsync(Guid id)
    {
        var customer = await _context.Customers
            .Where(c => c.CompanyId == CompanyId && c.Id == id)
            .Select(c => new CustomerDto
            {
                Id = c.Id,
                Code = c.Code,
                Name = c.Name,
                NameTh = c.NameTh,
                TaxId = c.TaxId,
                Address = c.Address,
                Phone = c.Phone,
                Email = c.Email,
                ContactPerson = c.ContactPerson,
                CreditLimit = c.CreditLimit,
                PaymentTermDays = c.PaymentTermDays,
                IsActive = c.IsActive
            })
            .FirstOrDefaultAsync();

        if (customer == null)
        {
            return ApiResponse<CustomerDto>.Fail("ไม่พบลูกค้า", "Customer not found");
        }

        return ApiResponse<CustomerDto>.Ok(customer);
    }

    public async Task<ApiResponse<PagedResult<CustomerDto>>> GetCustomersAsync(CustomerFilterDto filter)
    {
        var query = _context.Customers.Where(c => c.CompanyId == CompanyId);

        if (!string.IsNullOrEmpty(filter.SearchTerm))
        {
            var searchLower = filter.SearchTerm.ToLower();
            query = query.Where(c => c.Code.ToLower().Contains(searchLower) ||
                                     c.Name.ToLower().Contains(searchLower) ||
                                     (c.NameTh != null && c.NameTh.ToLower().Contains(searchLower)));
        }

        if (filter.IsActive.HasValue)
        {
            query = query.Where(c => c.IsActive == filter.IsActive.Value);
        }

        var totalCount = await query.CountAsync();

        var customers = await query
            .OrderBy(c => c.Code)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(c => new CustomerDto
            {
                Id = c.Id,
                Code = c.Code,
                Name = c.Name,
                NameTh = c.NameTh,
                TaxId = c.TaxId,
                Address = c.Address,
                Phone = c.Phone,
                Email = c.Email,
                ContactPerson = c.ContactPerson,
                CreditLimit = c.CreditLimit,
                PaymentTermDays = c.PaymentTermDays,
                IsActive = c.IsActive
            })
            .ToListAsync();

        return ApiResponse<PagedResult<CustomerDto>>.Ok(new PagedResult<CustomerDto>
        {
            Items = customers,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        });
    }

    public async Task<ApiResponse<CustomerDto>> CreateCustomerAsync(CreateCustomerDto dto)
    {
        // Check duplicate code
        if (await _context.Customers.AnyAsync(c => c.CompanyId == CompanyId && c.Code.ToLower() == dto.Code.ToLower()))
        {
            return ApiResponse<CustomerDto>.Fail("รหัสลูกค้าซ้ำ", "Customer code already exists");
        }

        var customer = new Customer
        {
            Id = Guid.NewGuid(),
            CompanyId = CompanyId,
            Code = dto.Code,
            Name = dto.Name,
            NameTh = dto.NameTh,
            TaxId = dto.TaxId,
            Address = dto.Address,
            Phone = dto.Phone,
            Email = dto.Email,
            ContactPerson = dto.ContactPerson,
            CreditLimit = dto.CreditLimit,
            PaymentTermDays = dto.PaymentTermDays,
            IsActive = true,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        _context.Customers.Add(customer);
        await _context.SaveChangesAsync();

        return await GetCustomerByIdAsync(customer.Id);
    }

    public async Task<ApiResponse<CustomerDto>> UpdateCustomerAsync(Guid id, UpdateCustomerDto dto)
    {
        var customer = await _context.Customers
            .FirstOrDefaultAsync(c => c.CompanyId == CompanyId && c.Id == id);

        if (customer == null)
        {
            return ApiResponse<CustomerDto>.Fail("ไม่พบลูกค้า", "Customer not found");
        }

        customer.Name = dto.Name;
        customer.NameTh = dto.NameTh;
        customer.TaxId = dto.TaxId;
        customer.Address = dto.Address;
        customer.Phone = dto.Phone;
        customer.Email = dto.Email;
        customer.ContactPerson = dto.ContactPerson;
        customer.CreditLimit = dto.CreditLimit;
        customer.PaymentTermDays = dto.PaymentTermDays;
        customer.IsActive = dto.IsActive;
        customer.UpdatedAt = _dateTime.UtcNow;
        customer.UpdatedBy = _currentUser.UserId;

        await _context.SaveChangesAsync();

        return await GetCustomerByIdAsync(id);
    }

    public async Task<ApiResponse<bool>> DeleteCustomerAsync(Guid id)
    {
        var customer = await _context.Customers
            .FirstOrDefaultAsync(c => c.CompanyId == CompanyId && c.Id == id);

        if (customer == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบลูกค้า", "Customer not found");
        }

        // Check if customer has transactions
        if (await _context.SalesOrders.AnyAsync(so => so.CustomerId == id))
        {
            return ApiResponse<bool>.Fail("ไม่สามารถลบลูกค้าที่มีรายการขายได้", "Cannot delete customer with sales transactions");
        }

        _context.Customers.Remove(customer);
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "ลบลูกค้าสำเร็จ", "Customer deleted successfully");
    }

    #endregion

    #region Quotations

    public async Task<ApiResponse<QuotationDto>> GetQuotationByIdAsync(Guid id)
    {
        var quotation = await _context.Quotations
            .Include(q => q.Customer)
            .Include(q => q.Lines)
                .ThenInclude(l => l.Item)
            .Where(q => q.CompanyId == CompanyId && q.Id == id)
            .FirstOrDefaultAsync();

        if (quotation == null)
        {
            return ApiResponse<QuotationDto>.Fail("ไม่พบใบเสนอราคา", "Quotation not found");
        }

        var dto = MapToQuotationDto(quotation);
        return ApiResponse<QuotationDto>.Ok(dto);
    }

    public async Task<ApiResponse<PagedResult<QuotationListDto>>> GetQuotationsAsync(QuotationFilterDto filter)
    {
        var query = _context.Quotations
            .Include(q => q.Customer)
            .Where(q => q.CompanyId == CompanyId);

        if (!string.IsNullOrEmpty(filter.SearchTerm))
        {
            var searchLower = filter.SearchTerm.ToLower();
            query = query.Where(q => q.QuotationNo.ToLower().Contains(searchLower) ||
                                     q.Customer.Name.ToLower().Contains(searchLower));
        }

        if (filter.CustomerId.HasValue)
        {
            query = query.Where(q => q.CustomerId == filter.CustomerId.Value);
        }

        if (!string.IsNullOrEmpty(filter.Status))
        {
            if (Enum.TryParse<DocumentStatus>(filter.Status, out var status))
            {
                query = query.Where(q => q.Status == status);
            }
        }

        if (filter.FromDate.HasValue)
        {
            query = query.Where(q => q.QuotationDate >= filter.FromDate.Value);
        }

        if (filter.ToDate.HasValue)
        {
            query = query.Where(q => q.QuotationDate <= filter.ToDate.Value);
        }

        var totalCount = await query.CountAsync();

        var quotations = await query
            .OrderByDescending(q => q.QuotationDate)
            .ThenByDescending(q => q.QuotationNo)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(q => new QuotationListDto
            {
                Id = q.Id,
                QuotationNo = q.QuotationNo,
                QuotationDate = q.QuotationDate,
                CustomerName = q.Customer.Name,
                TotalAmount = q.TotalAmount,
                Status = q.Status.ToString(),
                ValidUntil = q.ValidUntil
            })
            .ToListAsync();

        return ApiResponse<PagedResult<QuotationListDto>>.Ok(new PagedResult<QuotationListDto>
        {
            Items = quotations,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        });
    }

    public async Task<ApiResponse<QuotationDto>> CreateQuotationAsync(CreateQuotationDto dto)
    {
        // Generate quotation number
        var quotationNo = await GenerateDocumentNumberAsync("QT");

        var quotation = new Quotation
        {
            Id = Guid.NewGuid(),
            CompanyId = CompanyId,
            QuotationNo = quotationNo,
            QuotationDate = dto.QuotationDate,
            ValidUntil = dto.ValidUntil,
            CustomerId = dto.CustomerId,
            Status = DocumentStatus.Draft,
            Notes = dto.Notes,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        decimal subTotal = 0;
        int lineNo = 1;

        foreach (var lineDto in dto.Lines)
        {
            var item = await _context.Items.FindAsync(lineDto.ItemId);
            if (item == null) continue;

            var lineAmount = lineDto.Quantity * lineDto.UnitPrice * (1 - lineDto.DiscountPercent / 100);
            subTotal += lineAmount;

            quotation.Lines.Add(new QuotationLine
            {
                Id = Guid.NewGuid(),
                LineNo = lineNo++,
                ItemId = lineDto.ItemId,
                Description = item.Name,
                Quantity = lineDto.Quantity,
                Unit = item.SalesUnit ?? item.BaseUnit,
                UnitPrice = lineDto.UnitPrice,
                DiscountPercent = lineDto.DiscountPercent,
                TotalAmount = lineAmount
            });
        }

        quotation.SubTotal = subTotal;
        quotation.TaxAmount = subTotal * 0.07m; // 7% VAT
        quotation.TotalAmount = subTotal + quotation.TaxAmount;

        _context.Quotations.Add(quotation);
        await _context.SaveChangesAsync();

        return await GetQuotationByIdAsync(quotation.Id);
    }

    public async Task<ApiResponse<QuotationDto>> UpdateQuotationAsync(Guid id, UpdateQuotationDto dto)
    {
        var quotation = await _context.Quotations
            .Include(q => q.Lines)
            .FirstOrDefaultAsync(q => q.CompanyId == CompanyId && q.Id == id);

        if (quotation == null)
        {
            return ApiResponse<QuotationDto>.Fail("ไม่พบใบเสนอราคา", "Quotation not found");
        }

        if (quotation.Status != DocumentStatus.Draft)
        {
            return ApiResponse<QuotationDto>.Fail("ไม่สามารถแก้ไขใบเสนอราคาที่ไม่ใช่สถานะร่าง", "Can only edit draft quotations");
        }

        quotation.QuotationDate = dto.QuotationDate;
        quotation.ValidUntil = dto.ValidUntil;
        quotation.CustomerId = dto.CustomerId;
        quotation.Notes = dto.Notes;
        quotation.UpdatedAt = _dateTime.UtcNow;
        quotation.UpdatedBy = _currentUser.UserId;

        // Remove existing lines
        _context.QuotationLines.RemoveRange(quotation.Lines);

        // Add new lines
        decimal subTotal = 0;
        int lineNo = 1;

        foreach (var lineDto in dto.Lines)
        {
            var item = await _context.Items.FindAsync(lineDto.ItemId);
            if (item == null) continue;

            var lineAmount = lineDto.Quantity * lineDto.UnitPrice * (1 - lineDto.DiscountPercent / 100);
            subTotal += lineAmount;

            quotation.Lines.Add(new QuotationLine
            {
                Id = Guid.NewGuid(),
                QuotationId = quotation.Id,
                LineNo = lineNo++,
                ItemId = lineDto.ItemId,
                Description = item.Name,
                Quantity = lineDto.Quantity,
                Unit = item.SalesUnit ?? item.BaseUnit,
                UnitPrice = lineDto.UnitPrice,
                DiscountPercent = lineDto.DiscountPercent,
                TotalAmount = lineAmount
            });
        }

        quotation.SubTotal = subTotal;
        quotation.TaxAmount = subTotal * 0.07m;
        quotation.TotalAmount = subTotal + quotation.TaxAmount;

        await _context.SaveChangesAsync();

        return await GetQuotationByIdAsync(id);
    }

    public async Task<ApiResponse<bool>> DeleteQuotationAsync(Guid id)
    {
        var quotation = await _context.Quotations
            .Include(q => q.Lines)
            .FirstOrDefaultAsync(q => q.CompanyId == CompanyId && q.Id == id);

        if (quotation == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบใบเสนอราคา", "Quotation not found");
        }

        if (quotation.Status != DocumentStatus.Draft)
        {
            return ApiResponse<bool>.Fail("ไม่สามารถลบใบเสนอราคาที่ไม่ใช่สถานะร่าง", "Can only delete draft quotations");
        }

        _context.QuotationLines.RemoveRange(quotation.Lines);
        _context.Quotations.Remove(quotation);
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "ลบใบเสนอราคาสำเร็จ", "Quotation deleted successfully");
    }

    public async Task<ApiResponse<bool>> ApproveQuotationAsync(Guid id)
    {
        var quotation = await _context.Quotations
            .FirstOrDefaultAsync(q => q.CompanyId == CompanyId && q.Id == id);

        if (quotation == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบใบเสนอราคา", "Quotation not found");
        }

        if (quotation.Status != DocumentStatus.Draft)
        {
            return ApiResponse<bool>.Fail("สถานะไม่ถูกต้อง", "Invalid status for approval");
        }

        quotation.Status = DocumentStatus.Approved;
        quotation.ApprovedBy = _currentUser.UserId;
        quotation.ApprovedAt = _dateTime.UtcNow;
        quotation.UpdatedAt = _dateTime.UtcNow;
        quotation.UpdatedBy = _currentUser.UserId;

        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "อนุมัติใบเสนอราคาสำเร็จ", "Quotation approved successfully");
    }

    #endregion

    #region Sales Orders

    public async Task<ApiResponse<SalesOrderDto>> GetSalesOrderByIdAsync(Guid id)
    {
        var order = await _context.SalesOrders
            .Include(o => o.Customer)
            .Include(o => o.Lines)
                .ThenInclude(l => l.Item)
            .Where(o => o.CompanyId == CompanyId && o.Id == id)
            .FirstOrDefaultAsync();

        if (order == null)
        {
            return ApiResponse<SalesOrderDto>.Fail("ไม่พบใบสั่งขาย", "Sales order not found");
        }

        var dto = new SalesOrderDto
        {
            Id = order.Id,
            OrderNo = order.OrderNo,
            OrderDate = order.OrderDate,
            DeliveryDate = order.DeliveryDate,
            CustomerId = order.CustomerId,
            CustomerName = order.Customer.Name,
            Status = order.Status.ToString(),
            SubTotal = order.SubTotal,
            DiscountAmount = order.DiscountAmount,
            TaxAmount = order.TaxAmount,
            TotalAmount = order.TotalAmount,
            Notes = order.Notes,
            Lines = order.Lines.Select(l => new SalesOrderLineDto
            {
                Id = l.Id,
                LineNo = l.LineNo,
                ItemId = l.ItemId,
                ItemCode = l.Item.Code,
                ItemName = l.Item.Name,
                Quantity = l.Quantity,
                DeliveredQuantity = l.DeliveredQuantity,
                Unit = l.Unit,
                UnitPrice = l.UnitPrice,
                DiscountPercent = l.DiscountPercent,
                TotalAmount = l.TotalAmount
            }).ToList()
        };

        return ApiResponse<SalesOrderDto>.Ok(dto);
    }

    public async Task<ApiResponse<PagedResult<SalesOrderListDto>>> GetSalesOrdersAsync(SalesOrderFilterDto filter)
    {
        var query = _context.SalesOrders
            .Include(o => o.Customer)
            .Where(o => o.CompanyId == CompanyId);

        if (!string.IsNullOrEmpty(filter.SearchTerm))
        {
            var searchLower = filter.SearchTerm.ToLower();
            query = query.Where(o => o.OrderNo.ToLower().Contains(searchLower) ||
                                     o.Customer.Name.ToLower().Contains(searchLower));
        }

        if (filter.CustomerId.HasValue)
        {
            query = query.Where(o => o.CustomerId == filter.CustomerId.Value);
        }

        if (!string.IsNullOrEmpty(filter.Status))
        {
            if (Enum.TryParse<DocumentStatus>(filter.Status, out var status))
            {
                query = query.Where(o => o.Status == status);
            }
        }

        if (filter.FromDate.HasValue)
        {
            query = query.Where(o => o.OrderDate >= filter.FromDate.Value);
        }

        if (filter.ToDate.HasValue)
        {
            query = query.Where(o => o.OrderDate <= filter.ToDate.Value);
        }

        var totalCount = await query.CountAsync();

        var orders = await query
            .OrderByDescending(o => o.OrderDate)
            .ThenByDescending(o => o.OrderNo)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(o => new SalesOrderListDto
            {
                Id = o.Id,
                OrderNo = o.OrderNo,
                OrderDate = o.OrderDate,
                CustomerName = o.Customer.Name,
                TotalAmount = o.TotalAmount,
                Status = o.Status.ToString()
            })
            .ToListAsync();

        return ApiResponse<PagedResult<SalesOrderListDto>>.Ok(new PagedResult<SalesOrderListDto>
        {
            Items = orders,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        });
    }

    public async Task<ApiResponse<SalesOrderDto>> CreateSalesOrderAsync(CreateSalesOrderDto dto)
    {
        var orderNo = await GenerateDocumentNumberAsync("SO");

        var order = new SalesOrder
        {
            Id = Guid.NewGuid(),
            CompanyId = CompanyId,
            OrderNo = orderNo,
            OrderDate = dto.OrderDate,
            DeliveryDate = dto.DeliveryDate,
            CustomerId = dto.CustomerId,
            Status = DocumentStatus.Draft,
            Notes = dto.Notes,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        decimal subTotal = 0;
        int lineNo = 1;

        foreach (var lineDto in dto.Lines)
        {
            var item = await _context.Items.FindAsync(lineDto.ItemId);
            if (item == null) continue;

            var lineAmount = lineDto.Quantity * lineDto.UnitPrice * (1 - lineDto.DiscountPercent / 100);
            subTotal += lineAmount;

            order.Lines.Add(new SalesOrderLine
            {
                Id = Guid.NewGuid(),
                LineNo = lineNo++,
                ItemId = lineDto.ItemId,
                Description = item.Name,
                Quantity = lineDto.Quantity,
                DeliveredQuantity = 0,
                Unit = item.SalesUnit ?? item.BaseUnit,
                UnitPrice = lineDto.UnitPrice,
                DiscountPercent = lineDto.DiscountPercent,
                TotalAmount = lineAmount
            });
        }

        order.SubTotal = subTotal;
        order.TaxAmount = subTotal * 0.07m;
        order.TotalAmount = subTotal + order.TaxAmount;

        _context.SalesOrders.Add(order);
        await _context.SaveChangesAsync();

        return await GetSalesOrderByIdAsync(order.Id);
    }

    public async Task<ApiResponse<SalesOrderDto>> CreateSalesOrderFromQuotationAsync(Guid quotationId)
    {
        var quotation = await _context.Quotations
            .Include(q => q.Lines)
            .FirstOrDefaultAsync(q => q.CompanyId == CompanyId && q.Id == quotationId);

        if (quotation == null)
        {
            return ApiResponse<SalesOrderDto>.Fail("ไม่พบใบเสนอราคา", "Quotation not found");
        }

        if (quotation.Status != DocumentStatus.Approved)
        {
            return ApiResponse<SalesOrderDto>.Fail("ใบเสนอราคาต้องได้รับการอนุมัติก่อน", "Quotation must be approved first");
        }

        var createDto = new CreateSalesOrderDto
        {
            OrderDate = _dateTime.UtcNow,
            DeliveryDate = _dateTime.UtcNow.AddDays(7),
            CustomerId = quotation.CustomerId,
            Notes = $"Created from Quotation: {quotation.QuotationNo}",
            Lines = quotation.Lines.Select(l => new CreateSalesOrderLineDto
            {
                ItemId = l.ItemId,
                Quantity = l.Quantity,
                UnitPrice = l.UnitPrice,
                DiscountPercent = l.DiscountPercent
            }).ToList()
        };

        var result = await CreateSalesOrderAsync(createDto);

        if (result.Succeeded)
        {
            quotation.Status = DocumentStatus.Completed;
            await _context.SaveChangesAsync();
        }

        return result;
    }

    public async Task<ApiResponse<SalesOrderDto>> UpdateSalesOrderAsync(Guid id, UpdateSalesOrderDto dto)
    {
        var order = await _context.SalesOrders
            .Include(o => o.Lines)
            .FirstOrDefaultAsync(o => o.CompanyId == CompanyId && o.Id == id);

        if (order == null)
        {
            return ApiResponse<SalesOrderDto>.Fail("ไม่พบใบสั่งขาย", "Sales order not found");
        }

        if (order.Status != DocumentStatus.Draft)
        {
            return ApiResponse<SalesOrderDto>.Fail("ไม่สามารถแก้ไขใบสั่งขายที่ไม่ใช่สถานะร่าง", "Can only edit draft orders");
        }

        order.OrderDate = dto.OrderDate;
        order.DeliveryDate = dto.DeliveryDate;
        order.CustomerId = dto.CustomerId;
        order.Notes = dto.Notes;
        order.UpdatedAt = _dateTime.UtcNow;
        order.UpdatedBy = _currentUser.UserId;

        _context.SalesOrderLines.RemoveRange(order.Lines);

        decimal subTotal = 0;
        int lineNo = 1;

        foreach (var lineDto in dto.Lines)
        {
            var item = await _context.Items.FindAsync(lineDto.ItemId);
            if (item == null) continue;

            var lineAmount = lineDto.Quantity * lineDto.UnitPrice * (1 - lineDto.DiscountPercent / 100);
            subTotal += lineAmount;

            order.Lines.Add(new SalesOrderLine
            {
                Id = Guid.NewGuid(),
                SalesOrderId = order.Id,
                LineNo = lineNo++,
                ItemId = lineDto.ItemId,
                Description = item.Name,
                Quantity = lineDto.Quantity,
                DeliveredQuantity = 0,
                Unit = item.SalesUnit ?? item.BaseUnit,
                UnitPrice = lineDto.UnitPrice,
                DiscountPercent = lineDto.DiscountPercent,
                TotalAmount = lineAmount
            });
        }

        order.SubTotal = subTotal;
        order.TaxAmount = subTotal * 0.07m;
        order.TotalAmount = subTotal + order.TaxAmount;

        await _context.SaveChangesAsync();

        return await GetSalesOrderByIdAsync(id);
    }

    public async Task<ApiResponse<bool>> DeleteSalesOrderAsync(Guid id)
    {
        var order = await _context.SalesOrders
            .Include(o => o.Lines)
            .FirstOrDefaultAsync(o => o.CompanyId == CompanyId && o.Id == id);

        if (order == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบใบสั่งขาย", "Sales order not found");
        }

        if (order.Status != DocumentStatus.Draft)
        {
            return ApiResponse<bool>.Fail("ไม่สามารถลบใบสั่งขายที่ไม่ใช่สถานะร่าง", "Can only delete draft orders");
        }

        _context.SalesOrderLines.RemoveRange(order.Lines);
        _context.SalesOrders.Remove(order);
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "ลบใบสั่งขายสำเร็จ", "Sales order deleted successfully");
    }

    public async Task<ApiResponse<bool>> ApproveSalesOrderAsync(Guid id)
    {
        var order = await _context.SalesOrders
            .FirstOrDefaultAsync(o => o.CompanyId == CompanyId && o.Id == id);

        if (order == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบใบสั่งขาย", "Sales order not found");
        }

        if (order.Status != DocumentStatus.Draft)
        {
            return ApiResponse<bool>.Fail("สถานะไม่ถูกต้อง", "Invalid status");
        }

        order.Status = DocumentStatus.Approved;
        order.ApprovedBy = _currentUser.UserId;
        order.ApprovedAt = _dateTime.UtcNow;
        order.UpdatedAt = _dateTime.UtcNow;
        order.UpdatedBy = _currentUser.UserId;

        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "อนุมัติใบสั่งขายสำเร็จ", "Sales order approved");
    }

    #endregion

    #region Invoices

    public async Task<ApiResponse<InvoiceDto>> GetInvoiceByIdAsync(Guid id)
    {
        var invoice = await _context.Invoices
            .Include(i => i.Customer)
            .Include(i => i.Lines)
                .ThenInclude(l => l.Item)
            .Where(i => i.CompanyId == CompanyId && i.Id == id)
            .FirstOrDefaultAsync();

        if (invoice == null)
        {
            return ApiResponse<InvoiceDto>.Fail("ไม่พบใบแจ้งหนี้", "Invoice not found");
        }

        var dto = new InvoiceDto
        {
            Id = invoice.Id,
            InvoiceNo = invoice.InvoiceNo,
            InvoiceDate = invoice.InvoiceDate,
            DueDate = invoice.DueDate,
            CustomerId = invoice.CustomerId,
            CustomerName = invoice.Customer.Name,
            Status = invoice.Status.ToString(),
            SubTotal = invoice.SubTotal,
            DiscountAmount = invoice.DiscountAmount,
            TaxAmount = invoice.TaxAmount,
            TotalAmount = invoice.TotalAmount,
            PaidAmount = invoice.PaidAmount,
            BalanceAmount = invoice.TotalAmount - invoice.PaidAmount,
            Notes = invoice.Notes,
            Lines = invoice.Lines.Select(l => new InvoiceLineDto
            {
                Id = l.Id,
                LineNo = l.LineNo,
                ItemId = l.ItemId,
                ItemCode = l.Item.Code,
                ItemName = l.Item.Name,
                Quantity = l.Quantity,
                Unit = l.Unit,
                UnitPrice = l.UnitPrice,
                DiscountPercent = l.DiscountPercent,
                TotalAmount = l.TotalAmount
            }).ToList()
        };

        return ApiResponse<InvoiceDto>.Ok(dto);
    }

    public async Task<ApiResponse<PagedResult<InvoiceListDto>>> GetInvoicesAsync(InvoiceFilterDto filter)
    {
        var query = _context.Invoices
            .Include(i => i.Customer)
            .Where(i => i.CompanyId == CompanyId);

        if (!string.IsNullOrEmpty(filter.SearchTerm))
        {
            var searchLower = filter.SearchTerm.ToLower();
            query = query.Where(i => i.InvoiceNo.ToLower().Contains(searchLower) ||
                                     i.Customer.Name.ToLower().Contains(searchLower));
        }

        if (filter.CustomerId.HasValue)
        {
            query = query.Where(i => i.CustomerId == filter.CustomerId.Value);
        }

        if (!string.IsNullOrEmpty(filter.Status))
        {
            if (Enum.TryParse<DocumentStatus>(filter.Status, out var status))
            {
                query = query.Where(i => i.Status == status);
            }
        }

        var totalCount = await query.CountAsync();

        var invoices = await query
            .OrderByDescending(i => i.InvoiceDate)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(i => new InvoiceListDto
            {
                Id = i.Id,
                InvoiceNo = i.InvoiceNo,
                InvoiceDate = i.InvoiceDate,
                CustomerName = i.Customer.Name,
                TotalAmount = i.TotalAmount,
                PaidAmount = i.PaidAmount,
                Status = i.Status.ToString()
            })
            .ToListAsync();

        return ApiResponse<PagedResult<InvoiceListDto>>.Ok(new PagedResult<InvoiceListDto>
        {
            Items = invoices,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        });
    }

    public async Task<ApiResponse<InvoiceDto>> CreateInvoiceAsync(CreateInvoiceDto dto)
    {
        var invoiceNo = await GenerateDocumentNumberAsync("INV");

        var invoice = new Invoice
        {
            Id = Guid.NewGuid(),
            CompanyId = CompanyId,
            InvoiceNo = invoiceNo,
            InvoiceDate = dto.InvoiceDate,
            DueDate = dto.DueDate,
            CustomerId = dto.CustomerId,
            SalesOrderId = dto.SalesOrderId,
            Status = DocumentStatus.Draft,
            Notes = dto.Notes,
            CreatedAt = _dateTime.UtcNow,
            CreatedBy = _currentUser.UserId
        };

        decimal subTotal = 0;
        int lineNo = 1;

        foreach (var lineDto in dto.Lines)
        {
            var item = await _context.Items.FindAsync(lineDto.ItemId);
            if (item == null) continue;

            var lineAmount = lineDto.Quantity * lineDto.UnitPrice * (1 - lineDto.DiscountPercent / 100);
            subTotal += lineAmount;

            invoice.Lines.Add(new InvoiceLine
            {
                Id = Guid.NewGuid(),
                LineNo = lineNo++,
                ItemId = lineDto.ItemId,
                Description = item.Name,
                Quantity = lineDto.Quantity,
                Unit = item.SalesUnit ?? item.BaseUnit,
                UnitPrice = lineDto.UnitPrice,
                DiscountPercent = lineDto.DiscountPercent,
                TotalAmount = lineAmount
            });
        }

        invoice.SubTotal = subTotal;
        invoice.TaxAmount = subTotal * 0.07m;
        invoice.TotalAmount = subTotal + invoice.TaxAmount;

        _context.Invoices.Add(invoice);
        await _context.SaveChangesAsync();

        return await GetInvoiceByIdAsync(invoice.Id);
    }

    public async Task<ApiResponse<InvoiceDto>> CreateInvoiceFromSalesOrderAsync(Guid salesOrderId)
    {
        var order = await _context.SalesOrders
            .Include(o => o.Customer)
            .Include(o => o.Lines)
            .FirstOrDefaultAsync(o => o.CompanyId == CompanyId && o.Id == salesOrderId);

        if (order == null)
        {
            return ApiResponse<InvoiceDto>.Fail("ไม่พบใบสั่งขาย", "Sales order not found");
        }

        if (order.Status != DocumentStatus.Approved && order.Status != DocumentStatus.InProgress)
        {
            return ApiResponse<InvoiceDto>.Fail("ใบสั่งขายต้องได้รับการอนุมัติก่อน", "Sales order must be approved first");
        }

        var createDto = new CreateInvoiceDto
        {
            InvoiceDate = _dateTime.UtcNow,
            DueDate = _dateTime.UtcNow.AddDays(order.Customer.PaymentTermDays),
            CustomerId = order.CustomerId,
            SalesOrderId = order.Id,
            Notes = $"Created from Sales Order: {order.OrderNo}",
            Lines = order.Lines.Select(l => new CreateInvoiceLineDto
            {
                ItemId = l.ItemId,
                Quantity = l.Quantity,
                UnitPrice = l.UnitPrice,
                DiscountPercent = l.DiscountPercent
            }).ToList()
        };

        return await CreateInvoiceAsync(createDto);
    }

    public async Task<ApiResponse<bool>> ApproveInvoiceAsync(Guid id)
    {
        var invoice = await _context.Invoices
            .FirstOrDefaultAsync(i => i.CompanyId == CompanyId && i.Id == id);

        if (invoice == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบใบแจ้งหนี้", "Invoice not found");
        }

        invoice.Status = DocumentStatus.Approved;
        invoice.ApprovedBy = _currentUser.UserId;
        invoice.ApprovedAt = _dateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "อนุมัติใบแจ้งหนี้สำเร็จ", "Invoice approved");
    }

    public Task<ApiResponse<InvoiceDto>> UpdateInvoiceAsync(Guid id, UpdateInvoiceDto dto)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<bool>> DeleteInvoiceAsync(Guid id)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<DeliveryNoteDto>> GetDeliveryNoteByIdAsync(Guid id)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<PagedResult<DeliveryNoteListDto>>> GetDeliveryNotesAsync(DeliveryNoteFilterDto filter)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<DeliveryNoteDto>> CreateDeliveryNoteAsync(CreateDeliveryNoteDto dto)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<DeliveryNoteDto>> CreateDeliveryNoteFromSalesOrderAsync(Guid salesOrderId)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<bool>> ConfirmDeliveryAsync(Guid id)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<PaymentReceiptDto>> ReceivePaymentAsync(CreatePaymentReceiptDto dto)
    {
        throw new NotImplementedException();
    }

    public Task<ApiResponse<List<PaymentReceiptDto>>> GetPaymentsByInvoiceAsync(Guid invoiceId)
    {
        throw new NotImplementedException();
    }

    #endregion

    #region Helper Methods

    private async Task<string> GenerateDocumentNumberAsync(string prefix)
    {
        var today = _dateTime.UtcNow;
        var dateStr = today.ToString("yyyyMMdd");
        var pattern = $"{prefix}{dateStr}%";

        var lastNumber = await _context.Set<Quotation>()
            .Where(d => Microsoft.EntityFrameworkCore.EF.Functions.Like(d.QuotationNo, pattern))
            .Select(d => d.QuotationNo)
            .OrderByDescending(n => n)
            .FirstOrDefaultAsync();

        int sequence = 1;
        if (!string.IsNullOrEmpty(lastNumber))
        {
            var lastSeq = lastNumber.Substring(prefix.Length + 8);
            if (int.TryParse(lastSeq, out var parsed))
            {
                sequence = parsed + 1;
            }
        }

        return $"{prefix}{dateStr}{sequence:D4}";
    }

    private QuotationDto MapToQuotationDto(Quotation quotation)
    {
        return new QuotationDto
        {
            Id = quotation.Id,
            QuotationNo = quotation.QuotationNo,
            QuotationDate = quotation.QuotationDate,
            ValidUntil = quotation.ValidUntil,
            CustomerId = quotation.CustomerId,
            CustomerName = quotation.Customer.Name,
            Status = quotation.Status.ToString(),
            SubTotal = quotation.SubTotal,
            DiscountAmount = quotation.DiscountAmount,
            TaxAmount = quotation.TaxAmount,
            TotalAmount = quotation.TotalAmount,
            Notes = quotation.Notes,
            Lines = quotation.Lines.Select(l => new QuotationLineDto
            {
                Id = l.Id,
                LineNo = l.LineNo,
                ItemId = l.ItemId,
                ItemCode = l.Item.Code,
                ItemName = l.Item.Name,
                Quantity = l.Quantity,
                Unit = l.Unit,
                UnitPrice = l.UnitPrice,
                DiscountPercent = l.DiscountPercent,
                TotalAmount = l.TotalAmount
            }).ToList()
        };
    }

    #endregion
}
