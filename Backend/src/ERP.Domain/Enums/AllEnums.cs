namespace ERP.Domain.Enums;

#region Core Enums

public enum UserStatus
{
    Active = 1,
    Inactive = 2,
    Suspended = 3,
    Pending = 4
}

public enum SubscriptionStatus
{
    Trial = 1,
    Active = 2,
    GracePeriod = 3,
    Suspended = 4,
    Cancelled = 5,
    Expired = 6
}

public enum PaymentStatus
{
    Pending = 1,
    PendingVerification = 2,
    Verified = 3,
    Approved = 4,
    Rejected = 5,
    Refunded = 6
}

public enum PaymentMethod
{
    PromptPay = 1,
    BankTransfer = 2,
    CreditCard = 3
}

public enum NotificationType
{
    Info = 1,
    Warning = 2,
    Error = 3,
    Success = 4
}

public enum AuditAction
{
    Create = 1,
    Update = 2,
    Delete = 3,
    View = 4,
    Export = 5,
    Import = 6,
    Approve = 7,
    Reject = 8,
    Login = 9,
    Logout = 10
}

#endregion

#region Sales Enums

public enum QuotationStatus
{
    Draft = 1,
    Sent = 2,
    Accepted = 3,
    Rejected = 4,
    Expired = 5,
    ConvertedToOrder = 6
}

public enum SalesOrderStatus
{
    Draft = 1,
    Confirmed = 2,
    Processing = 3,
    PartiallyDelivered = 4,
    Delivered = 5,
    Completed = 6,
    Cancelled = 7
}

public enum DeliveryOrderStatus
{
    Draft = 1,
    Confirmed = 2,
    InTransit = 3,
    Delivered = 4,
    PartiallyDelivered = 5,
    Cancelled = 6
}

public enum InvoiceStatus
{
    Draft = 1,
    Issued = 2,
    Sent = 3,
    PartiallyPaid = 4,
    Paid = 5,
    Overdue = 6,
    Cancelled = 7,
    Refunded = 8
}

public enum ReceiptStatus
{
    Draft = 1,
    Confirmed = 2,
    Cancelled = 3
}

#endregion

#region Purchase Enums

public enum PurchaseRequisitionStatus
{
    Draft = 1,
    Submitted = 2,
    Approved = 3,
    Rejected = 4,
    Cancelled = 5,
    ConvertedToPO = 6
}

public enum PurchaseOrderStatus
{
    Draft = 1,
    Sent = 2,
    Confirmed = 3,
    PartiallyReceived = 4,
    Received = 5,
    Completed = 6,
    Cancelled = 7
}

public enum GoodsReceiptStatus
{
    Draft = 1,
    Confirmed = 2,
    QCPending = 3,
    QCPassed = 4,
    QCFailed = 5,
    Completed = 6,
    Cancelled = 7
}

#endregion

#region Inventory Enums

public enum ItemType
{
    RawMaterial = 1,
    WorkInProgress = 2,
    FinishedGoods = 3,
    Consumable = 4,
    SparePart = 5,
    Service = 6
}

public enum UnitOfMeasure
{
    Piece = 1,
    Kilogram = 2,
    Gram = 3,
    Liter = 4,
    Milliliter = 5,
    Meter = 6,
    Centimeter = 7,
    Box = 8,
    Pack = 9,
    Set = 10,
    Roll = 11,
    Sheet = 12,
    Dozen = 13
}

public enum StockTransactionType
{
    Receipt = 1,
    Issue = 2,
    Transfer = 3,
    Adjustment = 4,
    Return = 5,
    Scrap = 6,
    Production = 7
}

public enum StockAdjustmentReason
{
    PhysicalCount = 1,
    Damage = 2,
    Expired = 3,
    Lost = 4,
    Found = 5,
    SystemError = 6,
    Other = 7
}

#endregion

#region Production Enums

public enum ProductionOrderStatus
{
    Draft = 1,
    Released = 2,
    InProgress = 3,
    OnHold = 4,
    Completed = 5,
    Cancelled = 6
}

public enum ProductionOrderPriority
{
    Low = 1,
    Normal = 2,
    High = 3,
    Urgent = 4
}

public enum WorkCenterType
{
    Machine = 1,
    Labor = 2,
    Mixed = 3
}

public enum RoutingOperationStatus
{
    Pending = 1,
    Setup = 2,
    Running = 3,
    Completed = 4,
    OnHold = 5
}

#endregion

#region QC Enums

public enum QCType
{
    IncomingQC = 1,
    InProcessQC = 2,
    OutgoingQC = 3,
    RandomSampling = 4
}

public enum QCResult
{
    Pending = 1,
    Pass = 2,
    Fail = 3,
    ConditionalPass = 4
}

public enum QCDecision
{
    Accept = 1,
    Reject = 2,
    Rework = 3,
    Hold = 4
}

#endregion

#region Maintenance Enums

public enum MaintenanceType
{
    Preventive = 1,
    Corrective = 2,
    Predictive = 3,
    Emergency = 4
}

public enum MaintenanceJobStatus
{
    Requested = 1,
    Scheduled = 2,
    InProgress = 3,
    OnHold = 4,
    Completed = 5,
    Cancelled = 6
}

public enum MaintenancePriority
{
    Low = 1,
    Medium = 2,
    High = 3,
    Critical = 4
}

public enum AssetStatus
{
    Active = 1,
    Inactive = 2,
    UnderMaintenance = 3,
    Disposed = 4
}

#endregion

#region HR Enums

public enum EmployeeStatus
{
    Active = 1,
    OnLeave = 2,
    Resigned = 3,
    Terminated = 4
}

public enum ShiftType
{
    Morning = 1,
    Afternoon = 2,
    Night = 3,
    Flexible = 4
}

public enum AttendanceStatus
{
    Present = 1,
    Absent = 2,
    Late = 3,
    HalfDay = 4,
    Leave = 5,
    Holiday = 6
}

#endregion

#region Accounting Enums

public enum AccountType
{
    Asset = 1,
    Liability = 2,
    Equity = 3,
    Revenue = 4,
    Expense = 5
}

public enum JournalEntryStatus
{
    Draft = 1,
    Posted = 2,
    Reversed = 3
}

public enum JournalEntryType
{
    General = 1,
    Sales = 2,
    Purchase = 3,
    Payment = 4,
    Receipt = 5,
    Adjustment = 6
}

#endregion
