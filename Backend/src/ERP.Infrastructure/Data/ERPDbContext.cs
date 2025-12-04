using Microsoft.EntityFrameworkCore;
using ERP.Domain.Entities.Core;
using ERP.Domain.Entities.Subscription;
using ERP.Domain.Entities.Sales;
using ERP.Domain.Entities.Purchase;
using ERP.Domain.Entities.Inventory;
using ERP.Domain.Entities.Production;
using ERP.Domain.Entities.QualityControl;
using ERP.Domain.Entities.Maintenance;
using ERP.Domain.Entities.HR;
using ERP.Domain.Entities.Accounting;

namespace ERP.Infrastructure.Data;

public class ERPDbContext : DbContext
{
    public ERPDbContext(DbContextOptions<ERPDbContext> options) : base(options)
    {
    }

    #region Core
    public DbSet<Company> Companies { get; set; }
    public DbSet<CompanySettings> CompanySettings { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<Permission> Permissions { get; set; }
    public DbSet<UserRole> UserRoles { get; set; }
    public DbSet<RolePermission> RolePermissions { get; set; }
    public DbSet<AuditLog> AuditLogs { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    #endregion

    #region Subscription
    public DbSet<CompanySubscription> Subscriptions { get; set; }
    public DbSet<Payment> Payments { get; set; }
    public DbSet<Invoice> SubscriptionInvoices { get; set; }
    #endregion

    #region Sales
    public DbSet<Customer> Customers { get; set; }
    public DbSet<Quotation> Quotations { get; set; }
    public DbSet<QuotationLine> QuotationLines { get; set; }
    public DbSet<SalesOrder> SalesOrders { get; set; }
    public DbSet<SalesOrderLine> SalesOrderLines { get; set; }
    public DbSet<DeliveryOrder> DeliveryOrders { get; set; }
    public DbSet<DeliveryOrderLine> DeliveryOrderLines { get; set; }
    public DbSet<SalesInvoice> SalesInvoices { get; set; }
    public DbSet<SalesInvoiceLine> SalesInvoiceLines { get; set; }
    public DbSet<Receipt> Receipts { get; set; }
    public DbSet<AccountsReceivable> AccountsReceivables { get; set; }
    #endregion

    #region Purchase
    public DbSet<Supplier> Suppliers { get; set; }
    public DbSet<PurchaseRequisition> PurchaseRequisitions { get; set; }
    public DbSet<PurchaseRequisitionLine> PurchaseRequisitionLines { get; set; }
    public DbSet<PurchaseOrder> PurchaseOrders { get; set; }
    public DbSet<PurchaseOrderLine> PurchaseOrderLines { get; set; }
    public DbSet<GoodsReceipt> GoodsReceipts { get; set; }
    public DbSet<GoodsReceiptLine> GoodsReceiptLines { get; set; }
    public DbSet<PurchaseInvoice> PurchaseInvoices { get; set; }
    public DbSet<PurchaseInvoiceLine> PurchaseInvoiceLines { get; set; }
    public DbSet<PurchasePayment> PurchasePayments { get; set; }
    public DbSet<AccountsPayable> AccountsPayables { get; set; }
    #endregion

    #region Inventory
    public DbSet<Item> Items { get; set; }
    public DbSet<ItemCategory> ItemCategories { get; set; }
    public DbSet<ItemSupplier> ItemSuppliers { get; set; }
    public DbSet<Warehouse> Warehouses { get; set; }
    public DbSet<Location> Locations { get; set; }
    public DbSet<StockBalance> StockBalances { get; set; }
    public DbSet<StockTransaction> StockTransactions { get; set; }
    public DbSet<StockTransfer> StockTransfers { get; set; }
    public DbSet<StockTransferLine> StockTransferLines { get; set; }
    public DbSet<StockCount> StockCounts { get; set; }
    public DbSet<StockCountLine> StockCountLines { get; set; }
    #endregion

    #region Production
    public DbSet<BillOfMaterial> BillOfMaterials { get; set; }
    public DbSet<BOMLine> BOMLines { get; set; }
    public DbSet<WorkCenter> WorkCenters { get; set; }
    public DbSet<Routing> Routings { get; set; }
    public DbSet<RoutingOperation> RoutingOperations { get; set; }
    public DbSet<ProductionOrder> ProductionOrders { get; set; }
    public DbSet<ProductionOrderMaterial> ProductionOrderMaterials { get; set; }
    public DbSet<ProductionOrderOperation> ProductionOrderOperations { get; set; }
    public DbSet<ProductionResult> ProductionResults { get; set; }
    public DbSet<MaterialRequirement> MaterialRequirements { get; set; }
    #endregion

    #region Quality Control
    public DbSet<QCInspection> QCInspections { get; set; }
    public DbSet<QCInspectionLine> QCInspectionLines { get; set; }
    public DbSet<QCCheckItem> QCCheckItems { get; set; }
    public DbSet<QCCheckItemSpec> QCCheckItemSpecs { get; set; }
    public DbSet<QCDefect> QCDefects { get; set; }
    public DbSet<QCDefectType> QCDefectTypes { get; set; }
    #endregion

    #region Maintenance
    public DbSet<Asset> Assets { get; set; }
    public DbSet<MaintenancePlan> MaintenancePlans { get; set; }
    public DbSet<MaintenanceJob> MaintenanceJobs { get; set; }
    public DbSet<MaintenanceJobPart> MaintenanceJobParts { get; set; }
    public DbSet<MaintenanceJobLabor> MaintenanceJobLabors { get; set; }
    public DbSet<DowntimeRecord> DowntimeRecords { get; set; }
    #endregion

    #region HR
    public DbSet<Employee> Employees { get; set; }
    public DbSet<Shift> Shifts { get; set; }
    public DbSet<EmployeeShift> EmployeeShifts { get; set; }
    public DbSet<WorkSchedule> WorkSchedules { get; set; }
    public DbSet<WorkScheduleLine> WorkScheduleLines { get; set; }
    public DbSet<AttendanceRecord> AttendanceRecords { get; set; }
    public DbSet<AttendanceSummary> AttendanceSummaries { get; set; }
    public DbSet<Holiday> Holidays { get; set; }
    #endregion

    #region Accounting
    public DbSet<ChartOfAccount> ChartOfAccounts { get; set; }
    public DbSet<JournalEntry> JournalEntries { get; set; }
    public DbSet<JournalEntryLine> JournalEntryLines { get; set; }
    public DbSet<FiscalPeriod> FiscalPeriods { get; set; }
    public DbSet<GeneralLedger> GeneralLedgers { get; set; }
    public DbSet<TaxConfig> TaxConfigs { get; set; }
    public DbSet<BankAccount> BankAccounts { get; set; }
    public DbSet<Budget> Budgets { get; set; }
    public DbSet<BudgetLine> BudgetLines { get; set; }
    #endregion

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply configurations
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ERPDbContext).Assembly);

        // Global query filter for soft delete
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            if (typeof(Domain.Common.BaseEntity).IsAssignableFrom(entityType.ClrType))
            {
                var parameter = System.Linq.Expressions.Expression.Parameter(entityType.ClrType, "e");
                var property = System.Linq.Expressions.Expression.Property(parameter, "IsDeleted");
                var falseConstant = System.Linq.Expressions.Expression.Constant(false);
                var comparison = System.Linq.Expressions.Expression.Equal(property, falseConstant);
                var lambda = System.Linq.Expressions.Expression.Lambda(comparison, parameter);
                modelBuilder.Entity(entityType.ClrType).HasQueryFilter(lambda);
            }
        }

        // Configure relationships and indexes
        ConfigureCore(modelBuilder);
        ConfigureSubscription(modelBuilder);
        ConfigureSales(modelBuilder);
        ConfigurePurchase(modelBuilder);
        ConfigureInventory(modelBuilder);
        ConfigureProduction(modelBuilder);
        ConfigureQC(modelBuilder);
        ConfigureMaintenance(modelBuilder);
        ConfigureHR(modelBuilder);
        ConfigureAccounting(modelBuilder);
    }

    private void ConfigureCore(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Company>(entity =>
        {
            entity.HasIndex(e => e.Code).IsUnique();
            entity.HasIndex(e => e.TaxId);
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(e => e.Username).IsUnique();
            entity.HasIndex(e => e.Email).IsUnique();
            entity.HasOne(e => e.Company)
                  .WithMany(c => c.Users)
                  .HasForeignKey(e => e.CompanyId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.HasIndex(e => new { e.UserId, e.RoleId }).IsUnique();
        });

        modelBuilder.Entity<RolePermission>(entity =>
        {
            entity.HasIndex(e => new { e.RoleId, e.PermissionId }).IsUnique();
        });

        modelBuilder.Entity<Permission>(entity =>
        {
            entity.HasIndex(e => e.Code).IsUnique();
        });
    }

    private void ConfigureSubscription(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<CompanySubscription>(entity =>
        {
            entity.HasOne(e => e.Company)
                  .WithMany(c => c.Subscriptions)
                  .HasForeignKey(e => e.CompanyId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Payment>(entity =>
        {
            entity.HasIndex(e => e.PaymentNumber).IsUnique();
        });
    }

    private void ConfigureSales(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Customer>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.CustomerCode }).IsUnique();
        });

        modelBuilder.Entity<Quotation>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.QuotationNumber }).IsUnique();
        });

        modelBuilder.Entity<SalesOrder>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.OrderNumber }).IsUnique();
        });

        modelBuilder.Entity<DeliveryOrder>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.DeliveryNumber }).IsUnique();
        });

        modelBuilder.Entity<SalesInvoice>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.InvoiceNumber }).IsUnique();
        });
    }

    private void ConfigurePurchase(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Supplier>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.SupplierCode }).IsUnique();
        });

        modelBuilder.Entity<PurchaseRequisition>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.PRNumber }).IsUnique();
        });

        modelBuilder.Entity<PurchaseOrder>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.PONumber }).IsUnique();
        });

        modelBuilder.Entity<GoodsReceipt>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.GRNumber }).IsUnique();
        });
    }

    private void ConfigureInventory(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Item>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.ItemCode }).IsUnique();
            entity.HasIndex(e => e.Barcode);
        });

        modelBuilder.Entity<Warehouse>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.Code }).IsUnique();
        });

        modelBuilder.Entity<Location>(entity =>
        {
            entity.HasIndex(e => new { e.WarehouseId, e.Code }).IsUnique();
        });

        modelBuilder.Entity<StockBalance>(entity =>
        {
            entity.HasIndex(e => new { e.ItemId, e.WarehouseId, e.LocationId, e.LotNumber });
        });

        modelBuilder.Entity<StockTransaction>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.TransactionNumber }).IsUnique();
            entity.HasIndex(e => new { e.ItemId, e.TransactionDate });
        });
    }

    private void ConfigureProduction(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<BillOfMaterial>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.BOMCode }).IsUnique();
        });

        modelBuilder.Entity<WorkCenter>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.Code }).IsUnique();
        });

        modelBuilder.Entity<ProductionOrder>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.OrderNumber }).IsUnique();
        });
    }

    private void ConfigureQC(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<QCInspection>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.InspectionNumber }).IsUnique();
        });

        modelBuilder.Entity<QCCheckItem>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.Code }).IsUnique();
        });
    }

    private void ConfigureMaintenance(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Asset>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.AssetCode }).IsUnique();
        });

        modelBuilder.Entity<MaintenanceJob>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.JobNumber }).IsUnique();
        });
    }

    private void ConfigureHR(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Employee>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.EmployeeCode }).IsUnique();
            entity.HasOne(e => e.Manager)
                  .WithMany(m => m.Subordinates)
                  .HasForeignKey(e => e.ManagerId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Shift>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.Code }).IsUnique();
        });

        modelBuilder.Entity<AttendanceRecord>(entity =>
        {
            entity.HasIndex(e => new { e.EmployeeId, e.AttendanceDate }).IsUnique();
        });

        modelBuilder.Entity<AttendanceSummary>(entity =>
        {
            entity.HasIndex(e => new { e.EmployeeId, e.Year, e.Month }).IsUnique();
        });
    }

    private void ConfigureAccounting(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ChartOfAccount>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.AccountCode }).IsUnique();
            entity.HasOne(e => e.ParentAccount)
                  .WithMany(p => p.ChildAccounts)
                  .HasForeignKey(e => e.ParentAccountId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<JournalEntry>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.EntryNumber }).IsUnique();
        });

        modelBuilder.Entity<FiscalPeriod>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.Year, e.Period }).IsUnique();
        });

        modelBuilder.Entity<GeneralLedger>(entity =>
        {
            entity.HasIndex(e => new { e.AccountId, e.Year, e.Period }).IsUnique();
        });
    }
}
