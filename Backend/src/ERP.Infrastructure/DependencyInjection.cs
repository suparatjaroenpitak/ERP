using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using ERP.Application.Interfaces;
using ERP.Infrastructure.Services;

namespace ERP.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
    {
        // Common Services
        services.AddScoped<IDateTimeService, DateTimeService>();
        services.AddScoped<ICurrentUserService, CurrentUserService>();
        
        // Auth Service
        services.AddScoped<IAuthService, AuthService>();
        
        // Business Services
        services.AddScoped<ISalesService, SalesService>();
        services.AddScoped<IPurchaseService, PurchaseService>();
        services.AddScoped<IInventoryService, InventoryService>();
        services.AddScoped<IProductionService, ProductionService>();
        services.AddScoped<IQualityService, QualityService>();
        services.AddScoped<IMaintenanceService, MaintenanceService>();
        services.AddScoped<IHRService, HRService>();
        services.AddScoped<IAccountingService, AccountingService>();
        services.AddScoped<ISubscriptionService, SubscriptionService>();
        
        // HTTP Context for user info
        services.AddHttpContextAccessor();
        
        return services;
    }
}
