using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using ERP.Application.DTOs.Auth;
using ERP.Application.DTOs.Common;
using ERP.Application.Interfaces;
using ERP.Domain.Entities;
using ERP.Domain.Enums;
using ERP.Infrastructure.Data;

namespace ERP.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly ERPDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly IDateTimeService _dateTimeService;

    public AuthService(ERPDbContext context, IConfiguration configuration, IDateTimeService dateTimeService)
    {
        _context = context;
        _configuration = configuration;
        _dateTimeService = dateTimeService;
    }

    public async Task<ApiResponse<TokenDto>> LoginAsync(LoginDto dto)
    {
        var user = await _context.Users
            .Include(u => u.Company)
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());

        if (user == null)
        {
            return ApiResponse<TokenDto>.Fail("อีเมลหรือรหัสผ่านไม่ถูกต้อง", "Invalid email or password");
        }

        if (!VerifyPassword(dto.Password, user.PasswordHash))
        {
            // Increment failed login attempts
            user.FailedLoginAttempts++;
            if (user.FailedLoginAttempts >= 5)
            {
                user.LockoutEnd = _dateTimeService.UtcNow.AddMinutes(30);
            }
            await _context.SaveChangesAsync();

            return ApiResponse<TokenDto>.Fail("อีเมลหรือรหัสผ่านไม่ถูกต้อง", "Invalid email or password");
        }

        if (user.Status != UserStatus.Active)
        {
            return ApiResponse<TokenDto>.Fail("บัญชีผู้ใช้ถูกระงับ", "User account is suspended");
        }

        if (user.LockoutEnd.HasValue && user.LockoutEnd > _dateTimeService.UtcNow)
        {
            return ApiResponse<TokenDto>.Fail("บัญชีถูกล็อค กรุณาลองใหม่ภายหลัง", "Account is locked. Please try again later");
        }

        // Reset failed login attempts
        user.FailedLoginAttempts = 0;
        user.LockoutEnd = null;
        user.LastLoginAt = _dateTimeService.UtcNow;
        await _context.SaveChangesAsync();

        var token = await GenerateTokensAsync(user);
        return ApiResponse<TokenDto>.Ok(token, "เข้าสู่ระบบสำเร็จ", "Login successful");
    }

    public async Task<ApiResponse<TokenDto>> RegisterCompanyAsync(RegisterCompanyDto dto)
    {
        // Check if email already exists
        if (await _context.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.ToLower()))
        {
            return ApiResponse<TokenDto>.Fail("อีเมลนี้ถูกใช้งานแล้ว", "Email already exists");
        }

        // Check if company code exists
        if (await _context.Companies.AnyAsync(c => c.Code.ToLower() == dto.CompanyCode.ToLower()))
        {
            return ApiResponse<TokenDto>.Fail("รหัสบริษัทนี้ถูกใช้งานแล้ว", "Company code already exists");
        }

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            // Create company
            var company = new Company
            {
                Id = Guid.NewGuid(),
                Code = dto.CompanyCode,
                Name = dto.CompanyName,
                NameTh = dto.CompanyNameTh,
                TaxId = dto.TaxId,
                Address = dto.Address,
                Phone = dto.Phone,
                Email = dto.Email,
                IsActive = true,
                CreatedAt = _dateTimeService.UtcNow
            };
            _context.Companies.Add(company);

            // Create admin role for company
            var adminRole = new Role
            {
                Id = Guid.NewGuid(),
                CompanyId = company.Id,
                Name = "Admin",
                NameTh = "ผู้ดูแลระบบ",
                Description = "Company Administrator with full access",
                IsSystemRole = true,
                IsActive = true,
                CreatedAt = _dateTimeService.UtcNow
            };
            _context.Roles.Add(adminRole);

            // Add all permissions to admin role
            var permissions = await _context.Permissions.ToListAsync();
            foreach (var permission in permissions)
            {
                _context.RolePermissions.Add(new RolePermission
                {
                    Id = Guid.NewGuid(),
                    RoleId = adminRole.Id,
                    PermissionId = permission.Id
                });
            }

            // Create admin user
            var user = new User
            {
                Id = Guid.NewGuid(),
                CompanyId = company.Id,
                Email = dto.Email,
                Username = dto.Email.Split('@')[0],
                PasswordHash = HashPassword(dto.Password),
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                Phone = dto.Phone,
                Status = UserStatus.Active,
                PreferredLanguage = "th",
                PreferredTheme = "light",
                CreatedAt = _dateTimeService.UtcNow
            };
            _context.Users.Add(user);

            // Assign admin role to user
            _context.UserRoles.Add(new UserRole
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                RoleId = adminRole.Id
            });

            // Create trial subscription
            var trialDays = _configuration.GetValue<int>("Subscription:TrialDays", 14);
            var subscription = new CompanySubscription
            {
                Id = Guid.NewGuid(),
                CompanyId = company.Id,
                StartDate = _dateTimeService.UtcNow,
                EndDate = _dateTimeService.UtcNow.AddDays(trialDays),
                Status = SubscriptionStatus.Trial,
                CreatedAt = _dateTimeService.UtcNow
            };
            _context.CompanySubscriptions.Add(subscription);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            // Reload user with roles
            user = await _context.Users
                .Include(u => u.Company)
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                        .ThenInclude(r => r.RolePermissions)
                            .ThenInclude(rp => rp.Permission)
                .FirstAsync(u => u.Id == user.Id);

            var token = await GenerateTokensAsync(user);
            return ApiResponse<TokenDto>.Ok(token, "ลงทะเบียนสำเร็จ", "Registration successful");
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return ApiResponse<TokenDto>.Fail($"เกิดข้อผิดพลาด: {ex.Message}", $"Error: {ex.Message}");
        }
    }

    public async Task<ApiResponse<TokenDto>> RefreshTokenAsync(RefreshTokenDto dto)
    {
        var refreshToken = await _context.RefreshTokens
            .Include(rt => rt.User)
                .ThenInclude(u => u.Company)
            .Include(rt => rt.User)
                .ThenInclude(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                        .ThenInclude(r => r.RolePermissions)
                            .ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(rt => rt.Token == dto.RefreshToken);

        if (refreshToken == null)
        {
            return ApiResponse<TokenDto>.Fail("Refresh token ไม่ถูกต้อง", "Invalid refresh token");
        }

        if (refreshToken.ExpiresAt < _dateTimeService.UtcNow)
        {
            return ApiResponse<TokenDto>.Fail("Refresh token หมดอายุ", "Refresh token expired");
        }

        if (refreshToken.IsRevoked)
        {
            return ApiResponse<TokenDto>.Fail("Refresh token ถูกยกเลิก", "Refresh token revoked");
        }

        // Revoke old token
        refreshToken.IsRevoked = true;
        refreshToken.RevokedAt = _dateTimeService.UtcNow;

        var token = await GenerateTokensAsync(refreshToken.User);
        await _context.SaveChangesAsync();

        return ApiResponse<TokenDto>.Ok(token, "รีเฟรช token สำเร็จ", "Token refreshed successfully");
    }

    public async Task<ApiResponse<bool>> LogoutAsync(Guid userId)
    {
        var refreshTokens = await _context.RefreshTokens
            .Where(rt => rt.UserId == userId && !rt.IsRevoked)
            .ToListAsync();

        foreach (var token in refreshTokens)
        {
            token.IsRevoked = true;
            token.RevokedAt = _dateTimeService.UtcNow;
        }

        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, "ออกจากระบบสำเร็จ", "Logout successful");
    }

    public async Task<ApiResponse<bool>> ChangePasswordAsync(Guid userId, ChangePasswordDto dto)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
        {
            return ApiResponse<bool>.Fail("ไม่พบผู้ใช้", "User not found");
        }

        if (!VerifyPassword(dto.CurrentPassword, user.PasswordHash))
        {
            return ApiResponse<bool>.Fail("รหัสผ่านปัจจุบันไม่ถูกต้อง", "Current password is incorrect");
        }

        user.PasswordHash = HashPassword(dto.NewPassword);
        user.UpdatedAt = _dateTimeService.UtcNow;
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "เปลี่ยนรหัสผ่านสำเร็จ", "Password changed successfully");
    }

    public async Task<ApiResponse<bool>> ForgotPasswordAsync(ForgotPasswordDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());
        if (user == null)
        {
            // Don't reveal if email exists
            return ApiResponse<bool>.Ok(true, "หากอีเมลนี้มีอยู่ในระบบ จะได้รับลิงก์รีเซ็ตรหัสผ่าน", "If email exists, reset link will be sent");
        }

        // Generate reset token
        var resetToken = GenerateRandomToken();
        user.PasswordResetToken = resetToken;
        user.PasswordResetTokenExpiry = _dateTimeService.UtcNow.AddHours(24);
        await _context.SaveChangesAsync();

        // TODO: Send email with reset link
        // await _emailService.SendPasswordResetEmailAsync(user.Email, resetToken);

        return ApiResponse<bool>.Ok(true, "หากอีเมลนี้มีอยู่ในระบบ จะได้รับลิงก์รีเซ็ตรหัสผ่าน", "If email exists, reset link will be sent");
    }

    public async Task<ApiResponse<bool>> ResetPasswordAsync(ResetPasswordDto dto)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.PasswordResetToken == dto.Token);

        if (user == null)
        {
            return ApiResponse<bool>.Fail("Token ไม่ถูกต้อง", "Invalid token");
        }

        if (user.PasswordResetTokenExpiry < _dateTimeService.UtcNow)
        {
            return ApiResponse<bool>.Fail("Token หมดอายุ", "Token expired");
        }

        user.PasswordHash = HashPassword(dto.NewPassword);
        user.PasswordResetToken = null;
        user.PasswordResetTokenExpiry = null;
        user.UpdatedAt = _dateTimeService.UtcNow;
        await _context.SaveChangesAsync();

        return ApiResponse<bool>.Ok(true, "รีเซ็ตรหัสผ่านสำเร็จ", "Password reset successful");
    }

    public async Task<ApiResponse<UserDto>> GetCurrentUserAsync(Guid userId)
    {
        var user = await _context.Users
            .Include(u => u.Company)
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
        {
            return ApiResponse<UserDto>.Fail("ไม่พบผู้ใช้", "User not found");
        }

        var userDto = new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            Username = user.Username,
            FirstName = user.FirstName,
            LastName = user.LastName,
            FullName = $"{user.FirstName} {user.LastName}".Trim(),
            Phone = user.Phone,
            CompanyId = user.CompanyId,
            CompanyName = user.Company?.Name ?? "",
            Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList(),
            PreferredLanguage = user.PreferredLanguage,
            PreferredTheme = user.PreferredTheme
        };

        return ApiResponse<UserDto>.Ok(userDto);
    }

    public async Task<ApiResponse<UserDto>> UpdateProfileAsync(Guid userId, UpdateProfileDto dto)
    {
        var user = await _context.Users
            .Include(u => u.Company)
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
        {
            return ApiResponse<UserDto>.Fail("ไม่พบผู้ใช้", "User not found");
        }

        user.FirstName = dto.FirstName;
        user.LastName = dto.LastName;
        user.Phone = dto.Phone;
        user.PreferredLanguage = dto.PreferredLanguage;
        user.PreferredTheme = dto.PreferredTheme;
        user.UpdatedAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync();

        var userDto = new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            Username = user.Username,
            FirstName = user.FirstName,
            LastName = user.LastName,
            FullName = $"{user.FirstName} {user.LastName}".Trim(),
            Phone = user.Phone,
            CompanyId = user.CompanyId,
            CompanyName = user.Company?.Name ?? "",
            Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList(),
            PreferredLanguage = user.PreferredLanguage,
            PreferredTheme = user.PreferredTheme
        };

        return ApiResponse<UserDto>.Ok(userDto, "อัพเดทข้อมูลสำเร็จ", "Profile updated successfully");
    }

    public async Task<ApiResponse<List<string>>> GetUserPermissionsAsync(Guid userId)
    {
        var permissions = await _context.Users
            .Where(u => u.Id == userId)
            .SelectMany(u => u.UserRoles)
            .SelectMany(ur => ur.Role.RolePermissions)
            .Select(rp => rp.Permission.Code)
            .Distinct()
            .ToListAsync();

        return ApiResponse<List<string>>.Ok(permissions);
    }

    public async Task<ApiResponse<bool>> ValidateTokenAsync(string token)
    {
        try
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(_configuration["JwtSettings:SecretKey"]!);

            tokenHandler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ValidateIssuer = true,
                ValidIssuer = _configuration["JwtSettings:Issuer"],
                ValidateAudience = true,
                ValidAudience = _configuration["JwtSettings:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            }, out _);

            return ApiResponse<bool>.Ok(true);
        }
        catch
        {
            return ApiResponse<bool>.Fail("Token ไม่ถูกต้อง", "Invalid token");
        }
    }

    #region Private Methods

    private async Task<TokenDto> GenerateTokensAsync(User user)
    {
        var accessToken = GenerateAccessToken(user);
        var refreshToken = GenerateRandomToken();

        // Save refresh token
        var refreshTokenEntity = new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            Token = refreshToken,
            ExpiresAt = _dateTimeService.UtcNow.AddDays(_configuration.GetValue<int>("JwtSettings:RefreshTokenExpirationDays", 7)),
            CreatedAt = _dateTimeService.UtcNow
        };
        _context.RefreshTokens.Add(refreshTokenEntity);
        await _context.SaveChangesAsync();

        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var permissions = user.UserRoles
            .SelectMany(ur => ur.Role.RolePermissions)
            .Select(rp => rp.Permission.Code)
            .Distinct()
            .ToList();

        return new TokenDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            ExpiresAt = _dateTimeService.UtcNow.AddMinutes(_configuration.GetValue<int>("JwtSettings:AccessTokenExpirationMinutes", 60)),
            User = new UserDto
            {
                Id = user.Id,
                Email = user.Email,
                Username = user.Username,
                FirstName = user.FirstName,
                LastName = user.LastName,
                FullName = $"{user.FirstName} {user.LastName}".Trim(),
                Phone = user.Phone,
                CompanyId = user.CompanyId,
                CompanyName = user.Company?.Name ?? "",
                Roles = roles,
                Permissions = permissions,
                PreferredLanguage = user.PreferredLanguage,
                PreferredTheme = user.PreferredTheme
            }
        };
    }

    private string GenerateAccessToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["JwtSettings:SecretKey"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var permissions = user.UserRoles
            .SelectMany(ur => ur.Role.RolePermissions)
            .Select(rp => rp.Permission.Code)
            .Distinct()
            .ToList();

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email),
            new(ClaimTypes.Name, user.Username),
            new("CompanyId", user.CompanyId.ToString())
        };

        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        foreach (var permission in permissions)
        {
            claims.Add(new Claim("Permission", permission));
        }

        var token = new JwtSecurityToken(
            issuer: _configuration["JwtSettings:Issuer"],
            audience: _configuration["JwtSettings:Audience"],
            claims: claims,
            expires: _dateTimeService.UtcNow.AddMinutes(_configuration.GetValue<int>("JwtSettings:AccessTokenExpirationMinutes", 60)),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateRandomToken()
    {
        var randomBytes = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomBytes);
        return Convert.ToBase64String(randomBytes);
    }

    private static string HashPassword(string password)
    {
        return BCrypt.Net.BCrypt.HashPassword(password, BCrypt.Net.BCrypt.GenerateSalt(12));
    }

    private static bool VerifyPassword(string password, string hash)
    {
        return BCrypt.Net.BCrypt.Verify(password, hash);
    }

    #endregion
}
