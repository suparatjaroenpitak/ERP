using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ERP.Application.DTOs.Accounting;
using ERP.Application.Interfaces;
using ERP.Domain.Common;

namespace ERP.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountingController : ControllerBase
{
    private readonly IAccountingService _accountingService;
    private readonly ICurrentUserService _currentUserService;

    public AccountingController(IAccountingService accountingService, ICurrentUserService currentUserService)
    {
        _accountingService = accountingService;
        _currentUserService = currentUserService;
    }

    #region Chart of Accounts

    [HttpGet("accounts")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<List<AccountDto>>> GetAccounts(
        [FromQuery] string? search,
        [FromQuery] string? accountType,
        [FromQuery] bool? isActive)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _accountingService.GetAccountsAsync(tenantId, search, accountType, isActive);
        return Ok(result);
    }

    [HttpGet("accounts/{id}")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<AccountDto>> GetAccount(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var account = await _accountingService.GetAccountByIdAsync(tenantId, id);
        
        if (account == null)
            return NotFound();
            
        return Ok(account);
    }

    [HttpPost("accounts")]
    [Authorize(Policy = "Accounting.Create")]
    public async Task<ActionResult<AccountDto>> CreateAccount([FromBody] CreateAccountDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var account = await _accountingService.CreateAccountAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetAccount), new { id = account.Id }, account);
    }

    [HttpPut("accounts/{id}")]
    [Authorize(Policy = "Accounting.Edit")]
    public async Task<ActionResult<AccountDto>> UpdateAccount(Guid id, [FromBody] UpdateAccountDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var account = await _accountingService.UpdateAccountAsync(tenantId, userId, id, dto);
        
        if (account == null)
            return NotFound();
            
        return Ok(account);
    }

    [HttpDelete("accounts/{id}")]
    [Authorize(Policy = "Accounting.Delete")]
    public async Task<ActionResult> DeleteAccount(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _accountingService.DeleteAccountAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Journal Entries

    [HttpGet("journals")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<PagedResult<JournalEntryDto>>> GetJournalEntries(
        [FromQuery] string? search,
        [FromQuery] string? journalType,
        [FromQuery] string? status,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _accountingService.GetJournalEntriesAsync(tenantId, search, journalType, status, fromDate, toDate, page, pageSize);
        return Ok(result);
    }

    [HttpGet("journals/{id}")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<JournalEntryDto>> GetJournalEntry(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var journal = await _accountingService.GetJournalEntryByIdAsync(tenantId, id);
        
        if (journal == null)
            return NotFound();
            
        return Ok(journal);
    }

    [HttpPost("journals")]
    [Authorize(Policy = "Accounting.Create")]
    public async Task<ActionResult<JournalEntryDto>> CreateJournalEntry([FromBody] CreateJournalEntryDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var journal = await _accountingService.CreateJournalEntryAsync(tenantId, userId, dto);
        return CreatedAtAction(nameof(GetJournalEntry), new { id = journal.Id }, journal);
    }

    [HttpPut("journals/{id}")]
    [Authorize(Policy = "Accounting.Edit")]
    public async Task<ActionResult<JournalEntryDto>> UpdateJournalEntry(Guid id, [FromBody] UpdateJournalEntryDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var journal = await _accountingService.UpdateJournalEntryAsync(tenantId, userId, id, dto);
        
        if (journal == null)
            return NotFound();
            
        return Ok(journal);
    }

    [HttpPost("journals/{id}/post")]
    [Authorize(Policy = "Accounting.Post")]
    public async Task<ActionResult<JournalEntryDto>> PostJournalEntry(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var journal = await _accountingService.PostJournalEntryAsync(tenantId, userId, id);
        
        if (journal == null)
            return NotFound();
            
        return Ok(journal);
    }

    [HttpPost("journals/{id}/reverse")]
    [Authorize(Policy = "Accounting.Post")]
    public async Task<ActionResult<JournalEntryDto>> ReverseJournalEntry(Guid id, [FromBody] ReverseJournalDto dto)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var journal = await _accountingService.ReverseJournalEntryAsync(tenantId, userId, id, dto.ReversalDate, dto.Reason);
        
        if (journal == null)
            return NotFound();
            
        return Ok(journal);
    }

    [HttpDelete("journals/{id}")]
    [Authorize(Policy = "Accounting.Delete")]
    public async Task<ActionResult> DeleteJournalEntry(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _accountingService.DeleteJournalEntryAsync(tenantId, id);
        
        if (!result)
            return NotFound();
            
        return NoContent();
    }

    #endregion

    #region Financial Periods

    [HttpGet("periods")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<List<FinancialPeriodDto>>> GetFinancialPeriods([FromQuery] int? year)
    {
        var tenantId = _currentUserService.TenantId;
        var result = await _accountingService.GetFinancialPeriodsAsync(tenantId, year);
        return Ok(result);
    }

    [HttpPost("periods/{id}/close")]
    [Authorize(Policy = "Accounting.Post")]
    public async Task<ActionResult<FinancialPeriodDto>> ClosePeriod(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var period = await _accountingService.ClosePeriodAsync(tenantId, userId, id);
        
        if (period == null)
            return NotFound();
            
        return Ok(period);
    }

    [HttpPost("periods/{id}/reopen")]
    [Authorize(Policy = "Accounting.Post")]
    public async Task<ActionResult<FinancialPeriodDto>> ReopenPeriod(Guid id)
    {
        var tenantId = _currentUserService.TenantId;
        var userId = _currentUserService.UserId;
        var period = await _accountingService.ReopenPeriodAsync(tenantId, userId, id);
        
        if (period == null)
            return NotFound();
            
        return Ok(period);
    }

    #endregion

    #region Financial Reports

    [HttpGet("reports/trial-balance")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<TrialBalanceReportDto>> GetTrialBalance(
        [FromQuery] DateTime asOfDate,
        [FromQuery] bool includeZeroBalance = false)
    {
        var tenantId = _currentUserService.TenantId;
        var report = await _accountingService.GetTrialBalanceAsync(tenantId, asOfDate, includeZeroBalance);
        return Ok(report);
    }

    [HttpGet("reports/balance-sheet")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<BalanceSheetReportDto>> GetBalanceSheet([FromQuery] DateTime asOfDate)
    {
        var tenantId = _currentUserService.TenantId;
        var report = await _accountingService.GetBalanceSheetAsync(tenantId, asOfDate);
        return Ok(report);
    }

    [HttpGet("reports/income-statement")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<IncomeStatementReportDto>> GetIncomeStatement(
        [FromQuery] DateTime fromDate,
        [FromQuery] DateTime toDate)
    {
        var tenantId = _currentUserService.TenantId;
        var report = await _accountingService.GetIncomeStatementAsync(tenantId, fromDate, toDate);
        return Ok(report);
    }

    [HttpGet("reports/general-ledger")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<GeneralLedgerReportDto>> GetGeneralLedger(
        [FromQuery] Guid accountId,
        [FromQuery] DateTime fromDate,
        [FromQuery] DateTime toDate)
    {
        var tenantId = _currentUserService.TenantId;
        var report = await _accountingService.GetGeneralLedgerAsync(tenantId, accountId, fromDate, toDate);
        return Ok(report);
    }

    [HttpGet("reports/account-statement")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<AccountStatementDto>> GetAccountStatement(
        [FromQuery] Guid accountId,
        [FromQuery] DateTime fromDate,
        [FromQuery] DateTime toDate)
    {
        var tenantId = _currentUserService.TenantId;
        var statement = await _accountingService.GetAccountStatementAsync(tenantId, accountId, fromDate, toDate);
        return Ok(statement);
    }

    #endregion

    #region Dashboard

    [HttpGet("dashboard")]
    [Authorize(Policy = "Accounting.View")]
    public async Task<ActionResult<AccountingDashboardDto>> GetDashboard()
    {
        var tenantId = _currentUserService.TenantId;
        var dashboard = await _accountingService.GetDashboardAsync(tenantId);
        return Ok(dashboard);
    }

    #endregion
}

// DTOs
namespace ERP.Application.DTOs.Accounting
{
    public record AccountDto
    {
        public Guid Id { get; init; }
        public string AccountCode { get; init; } = string.Empty;
        public string AccountName { get; init; } = string.Empty;
        public string? AccountNameTh { get; init; }
        public string AccountType { get; init; } = string.Empty;
        public string? AccountCategory { get; init; }
        public Guid? ParentAccountId { get; init; }
        public string? ParentAccountCode { get; init; }
        public int Level { get; init; }
        public bool IsHeader { get; init; }
        public bool IsActive { get; init; }
        public string NormalBalance { get; init; } = string.Empty;
        public decimal CurrentBalance { get; init; }
        public string Currency { get; init; } = "THB";
        public string? Description { get; init; }
        public DateTime CreatedAt { get; init; }
    }

    public record CreateAccountDto
    {
        public string AccountCode { get; init; } = string.Empty;
        public string AccountName { get; init; } = string.Empty;
        public string? AccountNameTh { get; init; }
        public string AccountType { get; init; } = string.Empty;
        public string? AccountCategory { get; init; }
        public Guid? ParentAccountId { get; init; }
        public bool IsHeader { get; init; }
        public string NormalBalance { get; init; } = "debit";
        public string Currency { get; init; } = "THB";
        public string? Description { get; init; }
    }

    public record UpdateAccountDto : CreateAccountDto
    {
        public bool IsActive { get; init; } = true;
    }

    public record JournalEntryDto
    {
        public Guid Id { get; init; }
        public string JournalNumber { get; init; } = string.Empty;
        public string JournalType { get; init; } = string.Empty;
        public DateTime EntryDate { get; init; }
        public DateTime PostingDate { get; init; }
        public string? ReferenceType { get; init; }
        public string? ReferenceNumber { get; init; }
        public string Description { get; init; } = string.Empty;
        public decimal TotalDebit { get; init; }
        public decimal TotalCredit { get; init; }
        public string Status { get; init; } = string.Empty;
        public bool IsReversal { get; init; }
        public Guid? ReversalOfId { get; init; }
        public string? ReversalOfNumber { get; init; }
        public string CreatedByName { get; init; } = string.Empty;
        public string? PostedByName { get; init; }
        public DateTime? PostedAt { get; init; }
        public List<JournalLineDto> Lines { get; init; } = new();
        public DateTime CreatedAt { get; init; }
    }

    public record JournalLineDto
    {
        public Guid Id { get; init; }
        public int LineNumber { get; init; }
        public Guid AccountId { get; init; }
        public string AccountCode { get; init; } = string.Empty;
        public string AccountName { get; init; } = string.Empty;
        public string? Description { get; init; }
        public decimal DebitAmount { get; init; }
        public decimal CreditAmount { get; init; }
        public string? CostCenterCode { get; init; }
    }

    public record CreateJournalEntryDto
    {
        public string JournalType { get; init; } = "general";
        public DateTime EntryDate { get; init; }
        public DateTime PostingDate { get; init; }
        public string? ReferenceType { get; init; }
        public string? ReferenceNumber { get; init; }
        public string Description { get; init; } = string.Empty;
        public List<CreateJournalLineDto> Lines { get; init; } = new();
    }

    public record CreateJournalLineDto
    {
        public Guid AccountId { get; init; }
        public string? Description { get; init; }
        public decimal DebitAmount { get; init; }
        public decimal CreditAmount { get; init; }
        public Guid? CostCenterId { get; init; }
    }

    public record UpdateJournalEntryDto : CreateJournalEntryDto;

    public record ReverseJournalDto
    {
        public DateTime ReversalDate { get; init; }
        public string? Reason { get; init; }
    }

    public record FinancialPeriodDto
    {
        public Guid Id { get; init; }
        public string PeriodName { get; init; } = string.Empty;
        public int Year { get; init; }
        public int Month { get; init; }
        public DateTime StartDate { get; init; }
        public DateTime EndDate { get; init; }
        public string Status { get; init; } = string.Empty;
        public bool IsClosed { get; init; }
        public DateTime? ClosedAt { get; init; }
        public string? ClosedByName { get; init; }
    }

    public record TrialBalanceReportDto
    {
        public DateTime AsOfDate { get; init; }
        public string ReportName { get; init; } = "Trial Balance";
        public List<TrialBalanceLineDto> Lines { get; init; } = new();
        public decimal TotalDebit { get; init; }
        public decimal TotalCredit { get; init; }
        public bool IsBalanced { get; init; }
    }

    public record TrialBalanceLineDto
    {
        public Guid AccountId { get; init; }
        public string AccountCode { get; init; } = string.Empty;
        public string AccountName { get; init; } = string.Empty;
        public string AccountType { get; init; } = string.Empty;
        public decimal DebitBalance { get; init; }
        public decimal CreditBalance { get; init; }
    }

    public record BalanceSheetReportDto
    {
        public DateTime AsOfDate { get; init; }
        public string ReportName { get; init; } = "Balance Sheet";
        public BalanceSheetSectionDto Assets { get; init; } = new();
        public BalanceSheetSectionDto Liabilities { get; init; } = new();
        public BalanceSheetSectionDto Equity { get; init; } = new();
        public decimal TotalAssets { get; init; }
        public decimal TotalLiabilitiesAndEquity { get; init; }
    }

    public record BalanceSheetSectionDto
    {
        public string SectionName { get; init; } = string.Empty;
        public List<BalanceSheetLineDto> Lines { get; init; } = new();
        public decimal Total { get; init; }
    }

    public record BalanceSheetLineDto
    {
        public Guid AccountId { get; init; }
        public string AccountCode { get; init; } = string.Empty;
        public string AccountName { get; init; } = string.Empty;
        public string? Category { get; init; }
        public decimal Balance { get; init; }
        public int Level { get; init; }
        public bool IsHeader { get; init; }
    }

    public record IncomeStatementReportDto
    {
        public DateTime FromDate { get; init; }
        public DateTime ToDate { get; init; }
        public string ReportName { get; init; } = "Income Statement";
        public IncomeStatementSectionDto Revenue { get; init; } = new();
        public IncomeStatementSectionDto CostOfSales { get; init; } = new();
        public decimal GrossProfit { get; init; }
        public IncomeStatementSectionDto OperatingExpenses { get; init; } = new();
        public decimal OperatingIncome { get; init; }
        public IncomeStatementSectionDto OtherIncome { get; init; } = new();
        public IncomeStatementSectionDto OtherExpenses { get; init; } = new();
        public decimal IncomeBeforeTax { get; init; }
        public decimal IncomeTax { get; init; }
        public decimal NetIncome { get; init; }
    }

    public record IncomeStatementSectionDto
    {
        public string SectionName { get; init; } = string.Empty;
        public List<IncomeStatementLineDto> Lines { get; init; } = new();
        public decimal Total { get; init; }
    }

    public record IncomeStatementLineDto
    {
        public Guid AccountId { get; init; }
        public string AccountCode { get; init; } = string.Empty;
        public string AccountName { get; init; } = string.Empty;
        public decimal Amount { get; init; }
        public decimal? PreviousPeriodAmount { get; init; }
        public decimal? VariancePercent { get; init; }
    }

    public record GeneralLedgerReportDto
    {
        public Guid AccountId { get; init; }
        public string AccountCode { get; init; } = string.Empty;
        public string AccountName { get; init; } = string.Empty;
        public DateTime FromDate { get; init; }
        public DateTime ToDate { get; init; }
        public decimal OpeningBalance { get; init; }
        public decimal TotalDebit { get; init; }
        public decimal TotalCredit { get; init; }
        public decimal ClosingBalance { get; init; }
        public List<GeneralLedgerLineDto> Transactions { get; init; } = new();
    }

    public record GeneralLedgerLineDto
    {
        public DateTime Date { get; init; }
        public string JournalNumber { get; init; } = string.Empty;
        public string? ReferenceNumber { get; init; }
        public string Description { get; init; } = string.Empty;
        public decimal DebitAmount { get; init; }
        public decimal CreditAmount { get; init; }
        public decimal RunningBalance { get; init; }
    }

    public record AccountStatementDto
    {
        public Guid AccountId { get; init; }
        public string AccountCode { get; init; } = string.Empty;
        public string AccountName { get; init; } = string.Empty;
        public DateTime FromDate { get; init; }
        public DateTime ToDate { get; init; }
        public decimal OpeningBalance { get; init; }
        public decimal ClosingBalance { get; init; }
        public List<AccountStatementLineDto> Transactions { get; init; } = new();
    }

    public record AccountStatementLineDto
    {
        public DateTime Date { get; init; }
        public string JournalNumber { get; init; } = string.Empty;
        public string Description { get; init; } = string.Empty;
        public decimal Debit { get; init; }
        public decimal Credit { get; init; }
        public decimal Balance { get; init; }
    }

    public record AccountingDashboardDto
    {
        public decimal TotalAssets { get; init; }
        public decimal TotalLiabilities { get; init; }
        public decimal TotalEquity { get; init; }
        public decimal RevenueThisMonth { get; init; }
        public decimal ExpensesThisMonth { get; init; }
        public decimal NetIncomeThisMonth { get; init; }
        public decimal RevenueYTD { get; init; }
        public decimal ExpensesYTD { get; init; }
        public decimal NetIncomeYTD { get; init; }
        public int PendingJournals { get; init; }
        public FinancialPeriodDto CurrentPeriod { get; init; } = new();
        public List<MonthlyPLDto> MonthlyPL { get; init; } = new();
        public List<CashFlowDto> CashFlow { get; init; } = new();
    }

    public record MonthlyPLDto
    {
        public string Month { get; init; } = string.Empty;
        public decimal Revenue { get; init; }
        public decimal Expenses { get; init; }
        public decimal NetIncome { get; init; }
    }

    public record CashFlowDto
    {
        public string Category { get; init; } = string.Empty;
        public decimal Inflow { get; init; }
        public decimal Outflow { get; init; }
        public decimal Net { get; init; }
    }
}
