using ERP.Application.DTOs.Common;
using ERP.Application.DTOs.Accounting;

namespace ERP.Application.Interfaces;

public interface IAccountingService
{
    // Chart of Accounts
    Task<List<AccountDto>> GetAccountsAsync(Guid tenantId, string? search, string? accountType, bool? isActive);
    Task<AccountDto?> GetAccountByIdAsync(Guid tenantId, Guid id);
    Task<AccountDto> CreateAccountAsync(Guid tenantId, Guid userId, CreateAccountDto dto);
    Task<AccountDto?> UpdateAccountAsync(Guid tenantId, Guid userId, Guid id, UpdateAccountDto dto);
    Task<bool> DeleteAccountAsync(Guid tenantId, Guid id);
    
    // Journal Entries
    Task<PagedResult<JournalEntryDto>> GetJournalEntriesAsync(Guid tenantId, string? search, string? journalType, string? status, DateTime? fromDate, DateTime? toDate, int page, int pageSize);
    Task<JournalEntryDto?> GetJournalEntryByIdAsync(Guid tenantId, Guid id);
    Task<JournalEntryDto> CreateJournalEntryAsync(Guid tenantId, Guid userId, CreateJournalEntryDto dto);
    Task<JournalEntryDto?> UpdateJournalEntryAsync(Guid tenantId, Guid userId, Guid id, UpdateJournalEntryDto dto);
    Task<bool> DeleteJournalEntryAsync(Guid tenantId, Guid id);
    Task<JournalEntryDto?> PostJournalEntryAsync(Guid tenantId, Guid userId, Guid id);
    Task<JournalEntryDto?> ReverseJournalEntryAsync(Guid tenantId, Guid userId, Guid id, DateTime reversalDate, string? reason);
    
    // Financial Periods
    Task<List<FinancialPeriodDto>> GetFinancialPeriodsAsync(Guid tenantId, int? year);
    Task<FinancialPeriodDto?> ClosePeriodAsync(Guid tenantId, Guid userId, Guid id);
    Task<FinancialPeriodDto?> ReopenPeriodAsync(Guid tenantId, Guid userId, Guid id);
    
    // Financial Reports
    Task<TrialBalanceReportDto> GetTrialBalanceAsync(Guid tenantId, DateTime asOfDate, bool includeZeroBalance);
    Task<BalanceSheetReportDto> GetBalanceSheetAsync(Guid tenantId, DateTime asOfDate);
    Task<IncomeStatementReportDto> GetIncomeStatementAsync(Guid tenantId, DateTime fromDate, DateTime toDate);
    Task<GeneralLedgerReportDto> GetGeneralLedgerAsync(Guid tenantId, Guid accountId, DateTime fromDate, DateTime toDate);
    Task<AccountStatementDto> GetAccountStatementAsync(Guid tenantId, Guid accountId, DateTime fromDate, DateTime toDate);
    
    // Dashboard
    Task<AccountingDashboardDto> GetDashboardAsync(Guid tenantId);
}
