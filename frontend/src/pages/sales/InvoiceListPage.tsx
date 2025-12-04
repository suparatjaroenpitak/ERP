import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Download,
  Mail,
  Printer,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  CreditCard,
  DollarSign,
  Calendar,
  Ban,
} from 'lucide-react';
import { Button, Input, Select, Card, Modal, DataTable } from '../../components/ui';
import { formatCurrency, formatDate } from '../../lib/utils';

interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId?: string;
  orderNumber?: string;
  customerId: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'cancelled' | 'void';
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  currency: string;
  paymentTerms: string;
  items: number;
  notes?: string;
}

const mockInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2024-0001',
    orderId: 'SO-2024-0001',
    orderNumber: 'SO-2024-0001',
    customerId: 'C001',
    customerName: 'บริษัท เอบีซี จำกัด',
    invoiceDate: '2024-01-15',
    dueDate: '2024-02-15',
    status: 'paid',
    subtotal: 150000,
    taxAmount: 10500,
    totalAmount: 160500,
    paidAmount: 160500,
    currency: 'THB',
    paymentTerms: 'Net 30',
    items: 5,
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-0002',
    orderId: 'SO-2024-0002',
    orderNumber: 'SO-2024-0002',
    customerId: 'C002',
    customerName: 'บริษัท ไทยอุตสาหกรรม จำกัด',
    invoiceDate: '2024-01-18',
    dueDate: '2024-02-18',
    status: 'sent',
    subtotal: 450000,
    taxAmount: 31500,
    totalAmount: 481500,
    paidAmount: 0,
    currency: 'THB',
    paymentTerms: 'Net 30',
    items: 12,
  },
  {
    id: '3',
    invoiceNumber: 'INV-2024-0003',
    orderId: 'SO-2024-0003',
    orderNumber: 'SO-2024-0003',
    customerId: 'C003',
    customerName: 'Global Manufacturing Ltd.',
    invoiceDate: '2024-01-20',
    dueDate: '2024-02-20',
    status: 'partial',
    subtotal: 285000,
    taxAmount: 19950,
    totalAmount: 304950,
    paidAmount: 150000,
    currency: 'THB',
    paymentTerms: 'Net 30',
    items: 8,
    notes: 'ชำระบางส่วนแล้ว รอชำระส่วนที่เหลือ',
  },
  {
    id: '4',
    invoiceNumber: 'INV-2024-0004',
    customerId: 'C004',
    customerName: 'บริษัท สยามเทค จำกัด',
    invoiceDate: '2023-12-15',
    dueDate: '2024-01-15',
    status: 'overdue',
    subtotal: 220000,
    taxAmount: 15400,
    totalAmount: 235400,
    paidAmount: 0,
    currency: 'THB',
    paymentTerms: 'Net 30',
    items: 6,
    notes: 'เกินกำหนดชำระ 10 วัน',
  },
  {
    id: '5',
    invoiceNumber: 'INV-2024-0005',
    customerId: 'C005',
    customerName: 'บริษัท อีสเทิร์น พาร์ท จำกัด',
    invoiceDate: '2024-01-22',
    dueDate: '2024-02-22',
    status: 'draft',
    subtotal: 180000,
    taxAmount: 12600,
    totalAmount: 192600,
    paidAmount: 0,
    currency: 'THB',
    paymentTerms: 'Net 30',
    items: 4,
  },
];

const statusConfig = {
  draft: {
    label: 'ฉบับร่าง',
    labelEn: 'Draft',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: Receipt,
  },
  sent: {
    label: 'ส่งแล้ว',
    labelEn: 'Sent',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: Mail,
  },
  paid: {
    label: 'ชำระแล้ว',
    labelEn: 'Paid',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  partial: {
    label: 'ชำระบางส่วน',
    labelEn: 'Partial',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: Clock,
  },
  overdue: {
    label: 'เกินกำหนด',
    labelEn: 'Overdue',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: AlertTriangle,
  },
  cancelled: {
    label: 'ยกเลิก',
    labelEn: 'Cancelled',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: XCircle,
  },
  void: {
    label: 'โมฆะ',
    labelEn: 'Void',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: Ban,
  },
};

export const InvoiceListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [invoices] = useState<Invoice[]>(mockInvoices);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewDetail = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsDetailModalOpen(true);
    setShowActions(null);
  };

  const handleRecordPayment = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsPaymentModalOpen(true);
    setShowActions(null);
  };

  const columns = [
    {
      key: 'invoiceNumber',
      header: i18n.language === 'th' ? 'เลขที่ใบแจ้งหนี้' : 'Invoice No.',
      sortable: true,
      render: (value: string, row: Invoice) => (
        <div>
          <div className="font-medium text-primary-600 dark:text-primary-400">{value}</div>
          {row.orderNumber && (
            <div className="text-sm text-gray-500">Ref: {row.orderNumber}</div>
          )}
        </div>
      ),
    },
    {
      key: 'customerName',
      header: i18n.language === 'th' ? 'ลูกค้า' : 'Customer',
      sortable: true,
      render: (value: string) => (
        <span className="text-gray-900 dark:text-white">{value}</span>
      ),
    },
    {
      key: 'invoiceDate',
      header: i18n.language === 'th' ? 'วันที่' : 'Date',
      sortable: true,
      render: (value: string, row: Invoice) => (
        <div>
          <div>{formatDate(value)}</div>
          <div className="text-sm text-gray-500">
            {i18n.language === 'th' ? 'ครบกำหนด' : 'Due'}: {formatDate(row.dueDate)}
          </div>
        </div>
      ),
    },
    {
      key: 'totalAmount',
      header: i18n.language === 'th' ? 'ยอดรวม' : 'Total',
      sortable: true,
      render: (value: number, row: Invoice) => (
        <div className="text-right">
          <div className="font-medium">{formatCurrency(value, row.currency)}</div>
          {row.paidAmount > 0 && row.paidAmount < value && (
            <div className="text-sm text-green-600 dark:text-green-400">
              {i18n.language === 'th' ? 'ชำระแล้ว' : 'Paid'}: {formatCurrency(row.paidAmount, row.currency)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'balance',
      header: i18n.language === 'th' ? 'คงค้าง' : 'Balance',
      render: (_: unknown, row: Invoice) => {
        const balance = row.totalAmount - row.paidAmount;
        return (
          <div className={`text-right font-medium ${balance > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
            {formatCurrency(balance, row.currency)}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: i18n.language === 'th' ? 'สถานะ' : 'Status',
      render: (value: Invoice['status']) => {
        const config = statusConfig[value];
        const Icon = config.icon;
        return (
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            <Icon className="w-3 h-3" />
            {i18n.language === 'th' ? config.label : config.labelEn}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      render: (_: unknown, row: Invoice) => (
        <div className="relative">
          <button
            onClick={() => setShowActions(showActions === row.id ? null : row.id)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          {showActions === row.id && (
            <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-10">
              <div className="py-1">
                <button
                  onClick={() => handleViewDetail(row)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Eye className="w-4 h-4" />
                  {i18n.language === 'th' ? 'ดูรายละเอียด' : 'View Details'}
                </button>
                {row.status !== 'paid' && row.status !== 'cancelled' && row.status !== 'void' && (
                  <button
                    onClick={() => handleRecordPayment(row)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <CreditCard className="w-4 h-4" />
                    {i18n.language === 'th' ? 'บันทึกการชำระ' : 'Record Payment'}
                  </button>
                )}
                <button
                  onClick={() => console.log('Printing:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Printer className="w-4 h-4" />
                  {i18n.language === 'th' ? 'พิมพ์' : 'Print'}
                </button>
                <button
                  onClick={() => console.log('Emailing:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Mail className="w-4 h-4" />
                  {i18n.language === 'th' ? 'ส่งอีเมล' : 'Send Email'}
                </button>
                {row.status === 'draft' && (
                  <button
                    onClick={() => {
                      setSelectedInvoice(row);
                      setShowActions(null);
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Edit className="w-4 h-4" />
                    {i18n.language === 'th' ? 'แก้ไข' : 'Edit'}
                  </button>
                )}
                <hr className="my-1 border-gray-200 dark:border-gray-700" />
                {row.status !== 'void' && row.status !== 'cancelled' && (
                  <button
                    onClick={() => {
                      console.log('Voiding:', row.id);
                      setShowActions(null);
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Ban className="w-4 h-4" />
                    {i18n.language === 'th' ? 'ยกเลิกใบแจ้งหนี้' : 'Void Invoice'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Calculate summary stats
  const totalInvoices = filteredInvoices.length;
  const totalRevenue = filteredInvoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const totalOutstanding = filteredInvoices.reduce((sum, i) => sum + (i.totalAmount - i.paidAmount), 0);
  const overdueCount = filteredInvoices.filter((i) => i.status === 'overdue').length;
  const overdueAmount = filteredInvoices
    .filter((i) => i.status === 'overdue')
    .reduce((sum, i) => sum + (i.totalAmount - i.paidAmount), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.language === 'th' ? 'ใบแจ้งหนี้' : 'Invoices'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {i18n.language === 'th'
              ? 'จัดการใบแจ้งหนี้และติดตามการชำระเงิน'
              : 'Manage invoices and track payments'}
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          {i18n.language === 'th' ? 'สร้างใบแจ้งหนี้' : 'Create Invoice'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Receipt className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ใบแจ้งหนี้ทั้งหมด' : 'Total Invoices'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {totalInvoices}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'รายได้รับแล้ว' : 'Revenue Received'}
              </p>
              <p className="text-xl font-bold text-green-600 dark:text-green-400">
                {formatCurrency(totalRevenue, 'THB')}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ยอดค้างชำระ' : 'Outstanding'}
              </p>
              <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                {formatCurrency(totalOutstanding, 'THB')}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'เกินกำหนด' : 'Overdue'} ({overdueCount})
              </p>
              <p className="text-xl font-bold text-red-600 dark:text-red-400">
                {formatCurrency(overdueAmount, 'THB')}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder={i18n.language === 'th' ? 'ค้นหาใบแจ้งหนี้...' : 'Search invoices...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: i18n.language === 'th' ? 'ทุกสถานะ' : 'All Status' },
              { value: 'draft', label: i18n.language === 'th' ? 'ฉบับร่าง' : 'Draft' },
              { value: 'sent', label: i18n.language === 'th' ? 'ส่งแล้ว' : 'Sent' },
              { value: 'paid', label: i18n.language === 'th' ? 'ชำระแล้ว' : 'Paid' },
              { value: 'partial', label: i18n.language === 'th' ? 'ชำระบางส่วน' : 'Partial' },
              { value: 'overdue', label: i18n.language === 'th' ? 'เกินกำหนด' : 'Overdue' },
            ]}
            className="w-full sm:w-48"
          />
          <Button variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            {i18n.language === 'th' ? 'ช่วงวันที่' : 'Date Range'}
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            {i18n.language === 'th' ? 'ส่งออก' : 'Export'}
          </Button>
        </div>
      </Card>

      {/* Data Table */}
      <Card>
        <DataTable
          data={filteredInvoices}
          columns={columns}
          pageSize={10}
          onRowClick={handleViewDetail}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`${i18n.language === 'th' ? 'ใบแจ้งหนี้' : 'Invoice'}: ${selectedInvoice?.invoiceNumber}`}
        size="lg"
      >
        {selectedInvoice && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ลูกค้า' : 'Customer'}
                </label>
                <p className="font-medium">{selectedInvoice.customerName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันที่ออกใบแจ้งหนี้' : 'Invoice Date'}
                </label>
                <p className="font-medium">{formatDate(selectedInvoice.invoiceDate)}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันครบกำหนด' : 'Due Date'}
                </label>
                <p className="font-medium">{formatDate(selectedInvoice.dueDate)}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'เงื่อนไขการชำระ' : 'Payment Terms'}
                </label>
                <p className="font-medium">{selectedInvoice.paymentTerms}</p>
              </div>
              {selectedInvoice.orderNumber && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'อ้างอิงใบสั่งขาย' : 'Sales Order Ref'}
                  </label>
                  <p className="font-medium text-primary-600 dark:text-primary-400">
                    {selectedInvoice.orderNumber}
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">
                  {i18n.language === 'th' ? 'ยอดก่อน VAT' : 'Subtotal'}
                </span>
                <span>{formatCurrency(selectedInvoice.subtotal, selectedInvoice.currency)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">VAT (7%)</span>
                <span>{formatCurrency(selectedInvoice.taxAmount, selectedInvoice.currency)}</span>
              </div>
              <div className="flex justify-between py-2 font-bold text-lg border-t border-gray-200 dark:border-gray-700">
                <span>{i18n.language === 'th' ? 'ยอดรวม' : 'Total'}</span>
                <span>{formatCurrency(selectedInvoice.totalAmount, selectedInvoice.currency)}</span>
              </div>
              <div className="flex justify-between py-2 text-green-600 dark:text-green-400">
                <span>{i18n.language === 'th' ? 'ชำระแล้ว' : 'Paid'}</span>
                <span>{formatCurrency(selectedInvoice.paidAmount, selectedInvoice.currency)}</span>
              </div>
              <div className="flex justify-between py-2 font-bold text-lg text-red-600 dark:text-red-400">
                <span>{i18n.language === 'th' ? 'คงค้าง' : 'Balance Due'}</span>
                <span>
                  {formatCurrency(
                    selectedInvoice.totalAmount - selectedInvoice.paidAmount,
                    selectedInvoice.currency
                  )}
                </span>
              </div>
            </div>

            {selectedInvoice.notes && (
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
                </label>
                <p className="mt-1">{selectedInvoice.notes}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                {i18n.language === 'th' ? 'ปิด' : 'Close'}
              </Button>
              <Button variant="outline">
                <Printer className="w-4 h-4 mr-2" />
                {i18n.language === 'th' ? 'พิมพ์' : 'Print'}
              </Button>
              {selectedInvoice.status !== 'paid' && selectedInvoice.status !== 'void' && (
                <Button onClick={() => {
                  setIsDetailModalOpen(false);
                  handleRecordPayment(selectedInvoice);
                }}>
                  <CreditCard className="w-4 h-4 mr-2" />
                  {i18n.language === 'th' ? 'บันทึกการชำระ' : 'Record Payment'}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Payment Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={i18n.language === 'th' ? 'บันทึกการชำระเงิน' : 'Record Payment'}
        size="md"
      >
        {selectedInvoice && (
          <form className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  {i18n.language === 'th' ? 'ใบแจ้งหนี้' : 'Invoice'}
                </span>
                <span className="font-medium">{selectedInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-gray-600 dark:text-gray-400">
                  {i18n.language === 'th' ? 'ยอดค้างชำระ' : 'Balance Due'}
                </span>
                <span className="font-bold text-red-600 dark:text-red-400">
                  {formatCurrency(
                    selectedInvoice.totalAmount - selectedInvoice.paidAmount,
                    selectedInvoice.currency
                  )}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <Input
                label={i18n.language === 'th' ? 'จำนวนเงินที่รับ' : 'Amount Received'}
                type="number"
                defaultValue={selectedInvoice.totalAmount - selectedInvoice.paidAmount}
                required
              />
              <Input
                label={i18n.language === 'th' ? 'วันที่รับชำระ' : 'Payment Date'}
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                required
              />
              <Select
                label={i18n.language === 'th' ? 'วิธีการชำระ' : 'Payment Method'}
                options={[
                  { value: 'bank_transfer', label: i18n.language === 'th' ? 'โอนเงินธนาคาร' : 'Bank Transfer' },
                  { value: 'cash', label: i18n.language === 'th' ? 'เงินสด' : 'Cash' },
                  { value: 'cheque', label: i18n.language === 'th' ? 'เช็ค' : 'Cheque' },
                  { value: 'credit_card', label: i18n.language === 'th' ? 'บัตรเครดิต' : 'Credit Card' },
                  { value: 'promptpay', label: 'PromptPay' },
                ]}
                required
              />
              <Input
                label={i18n.language === 'th' ? 'เลขที่อ้างอิง' : 'Reference Number'}
                placeholder={i18n.language === 'th' ? 'เช่น เลขที่โอน, เลขเช็ค' : 'e.g. Transfer No., Cheque No.'}
              />
              <Input
                label={i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
                placeholder={i18n.language === 'th' ? 'หมายเหตุเพิ่มเติม' : 'Additional notes'}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPaymentModalOpen(false)}
              >
                {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
              </Button>
              <Button type="submit">
                <CheckCircle className="w-4 h-4 mr-2" />
                {i18n.language === 'th' ? 'บันทึกการชำระ' : 'Record Payment'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default InvoiceListPage;
