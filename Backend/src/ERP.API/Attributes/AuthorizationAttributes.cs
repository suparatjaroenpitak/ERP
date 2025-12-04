using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace ERP.API.Attributes;

/// <summary>
/// Attribute to require specific permission(s) for an action
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = true)]
public class RequirePermissionAttribute : Attribute, IAuthorizationFilter
{
    public string Permission { get; }

    public RequirePermissionAttribute(string permission)
    {
        Permission = permission;
    }

    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;

        if (!user.Identity?.IsAuthenticated ?? true)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        // Super Admin bypass
        if (user.IsInRole("SuperAdmin"))
        {
            return;
        }

        // Check for permission in claims
        var permissions = user.FindAll("permission")
            .Select(c => c.Value)
            .ToList();

        if (!permissions.Contains(Permission))
        {
            context.Result = new ForbidResult();
        }
    }
}

/// <summary>
/// Attribute to require company admin role
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class RequireCompanyAdminAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;

        if (!user.Identity?.IsAuthenticated ?? true)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        if (!user.IsInRole("SuperAdmin") && !user.IsInRole("CompanyAdmin"))
        {
            context.Result = new ForbidResult();
        }
    }
}

/// <summary>
/// Attribute to require super admin role
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class RequireSuperAdminAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;

        if (!user.Identity?.IsAuthenticated ?? true)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        if (!user.IsInRole("SuperAdmin"))
        {
            context.Result = new ForbidResult();
        }
    }
}

/// <summary>
/// Attribute to check subscription status before allowing access
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class RequireActiveSubscriptionAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;

        if (!user.Identity?.IsAuthenticated ?? true)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        // Super Admin bypass
        if (user.IsInRole("SuperAdmin"))
        {
            return;
        }

        var subscriptionStatus = user.FindFirst("subscriptionStatus")?.Value;

        if (string.IsNullOrEmpty(subscriptionStatus) || 
            subscriptionStatus == "Suspended" || 
            subscriptionStatus == "Cancelled" ||
            subscriptionStatus == "Expired")
        {
            context.Result = new ObjectResult(new
            {
                success = false,
                message = "Your subscription is not active. Please renew your subscription to continue.",
                statusCode = 402
            })
            {
                StatusCode = 402
            };
        }
    }
}
