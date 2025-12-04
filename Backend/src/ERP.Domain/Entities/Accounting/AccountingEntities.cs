using ERP.Domain.Common;
using ERP.Domain.Enums;

namespace ERP.Domain.Entities.Accounting;

/// <summary>
/// Chart of Accounts
/// </summary>
public class ChartOfAccount : BaseCompanyEntity
{
    public string AccountCode { get; set; } = string.Empty;
    public string AccountName { get; set; } = string.Empty;
    public string? AccountNameTh { get; set; }
    public AccountType Type { get; set; }
    public Guid? ParentAccountId { get; set; }
    public int Level { get; set; } = 1;
    public bool IsHeader { get; set; } = false;
    public bool IsActive { get; set; } = true;
    public string? Description { get; set; }
    public decimal? OpeningBalance { get; set; }
    public string Currency { get; set; } = "THB";
    
    // Navigation
    public virtual ChartOfAccount? ParentAccount { get; set; }
    public virtual ICollection<ChartOfAccount> ChildAccounts { get; set; } = new List<ChartOfAccount>();
    public virtual ICollection<JournalEntryLine> JournalLines { get; set; } = new List<JournalEntryLine>();
}

/// <summary>
/// Journal Entry (General Journal)
/// </summary>
public class JournalEntry : BaseCompanyEntity
{
    public string EntryNumber { get; set; } = string.Empty;
    public DateTime EntryDate { get; set; }
    public JournalEntryType Type { get; set; } = JournalEntryType.General;
    public JournalEntryStatus Status { get; set; } = JournalEntryStatus.Draft;
    public string? Reference { get; set; }
    public string? Description { get; set; }
    public decimal TotalDebit { get; set; }
    public decimal TotalCredit { get; set; }
    public string Currency { get; set; } = "THB";
    public decimal ExchangeRate { get; set; } = 1;
    public string? SourceModule { get; set; } // Sales, Purchase, etc.
    public string? SourceDocumentType { get; set; }
    public string? SourceDocumentNumber { get; set; }
    public Guid? SourceDocumentId { get; set; }
    public Guid? ReversedFromId { get; set; }
    public Guid? PostedBy { get; set; }
    public DateTime? PostedAt { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual JournalEntry? ReversedFrom { get; set; }
    public virtual ICollection<JournalEntryLine> Lines { get; set; } = new List<JournalEntryLine>();
}

/// <summary>
/// Journal Entry Line
/// </summary>
public class JournalEntryLine : BaseEntity
{
    public Guid JournalEntryId { get; set; }
    public int LineNumber { get; set; }
    public Guid AccountId { get; set; }
    public string? Description { get; set; }
    public decimal DebitAmount { get; set; }
    public decimal CreditAmount { get; set; }
    public string Currency { get; set; } = "THB";
    public decimal ExchangeRate { get; set; } = 1;
    public decimal DebitAmountBase { get; set; }
    public decimal CreditAmountBase { get; set; }
    public string? CostCenter { get; set; }
    public string? Project { get; set; }
    
    // Navigation
    public virtual JournalEntry JournalEntry { get; set; } = null!;
    public virtual ChartOfAccount Account { get; set; } = null!;
}

/// <summary>
/// Fiscal Period
/// </summary>
public class FiscalPeriod : BaseCompanyEntity
{
    public int Year { get; set; }
    public int Period { get; set; } // 1-12 for months
    public string Name { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public bool IsClosed { get; set; } = false;
    public DateTime? ClosedAt { get; set; }
    public Guid? ClosedBy { get; set; }
}

/// <summary>
/// General Ledger (GL) - Running balance
/// </summary>
public class GeneralLedger : BaseCompanyEntity
{
    public Guid AccountId { get; set; }
    public int Year { get; set; }
    public int Period { get; set; }
    public decimal OpeningDebit { get; set; }
    public decimal OpeningCredit { get; set; }
    public decimal PeriodDebit { get; set; }
    public decimal PeriodCredit { get; set; }
    public decimal ClosingDebit { get; set; }
    public decimal ClosingCredit { get; set; }
    public decimal Balance { get; set; }
    public string Currency { get; set; } = "THB";
    
    // Navigation
    public virtual ChartOfAccount Account { get; set; } = null!;
}

/// <summary>
/// Tax Configuration
/// </summary>
public class TaxConfig : BaseCompanyEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? NameTh { get; set; }
    public decimal Rate { get; set; }
    public string TaxType { get; set; } = string.Empty; // VAT, WHT
    public Guid? SalesAccountId { get; set; }
    public Guid? PurchaseAccountId { get; set; }
    public bool IsDefault { get; set; } = false;
    public bool IsActive { get; set; } = true;
    
    // Navigation
    public virtual ChartOfAccount? SalesAccount { get; set; }
    public virtual ChartOfAccount? PurchaseAccount { get; set; }
}

/// <summary>
/// Bank Account
/// </summary>
public class BankAccount : BaseCompanyEntity
{
    public string AccountCode { get; set; } = string.Empty;
    public string AccountName { get; set; } = string.Empty;
    public string BankName { get; set; } = string.Empty;
    public string AccountNumber { get; set; } = string.Empty;
    public string? BranchName { get; set; }
    public string? SwiftCode { get; set; }
    public string Currency { get; set; } = "THB";
    public decimal CurrentBalance { get; set; }
    public Guid? GLAccountId { get; set; }
    public bool IsActive { get; set; } = true;
    
    // Navigation
    public virtual ChartOfAccount? GLAccount { get; set; }
}

/// <summary>
/// Budget
/// </summary>
public class Budget : BaseCompanyEntity
{
    public string BudgetCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int Year { get; set; }
    public string? Department { get; set; }
    public string Status { get; set; } = "Draft";
    public string? Notes { get; set; }
    
    // Navigation
    public virtual ICollection<BudgetLine> Lines { get; set; } = new List<BudgetLine>();
}

/// <summary>
/// Budget Line
/// </summary>
public class BudgetLine : BaseEntity
{
    public Guid BudgetId { get; set; }
    public Guid AccountId { get; set; }
    public int Period { get; set; }
    public decimal BudgetAmount { get; set; }
    public decimal ActualAmount { get; set; }
    public decimal Variance { get; set; }
    public string? Notes { get; set; }
    
    // Navigation
    public virtual Budget Budget { get; set; } = null!;
    public virtual ChartOfAccount Account { get; set; } = null!;
}
