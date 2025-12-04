import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Download,
  Mail,
  Copy,
  CheckCircle,
  XCircle,
  Clock,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Send,
  FileCheck,
} from 'lucide-react';
import { Button, Input, Select, Card, Modal, DataTable } from '../../components/ui';
import { formatCurrency, formatDate } from '../../lib/utils';

interface Quotation {
  id: string;
  quotationNumber: string;
  customerId: string;
  customerName: string;
  quotationDate: string;
  validUntil: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired' | 'converted';
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  salesPerson: string;
  items: number;
  notes?: string;
}

const mockQuotations: Quotation[] = [
  {
    id: '1',
    quotationNumber: 'QT-2024-0001',
    customerId: 'C001',
    customerName: 'บริษัท เอบีซี จำกัด',
    quotationDate: '2024-01-15',
    validUntil: '2024-02-15',
    status: 'sent',
    subtotal: 150000,
    taxAmount: 10500,
    totalAmount: 160500,
    currency: 'THB',
    salesPerson: 'สมชาย ใจดี',
    items: 5,
    notes: 'ส่วนลดพิเศษสำหรับลูกค้าประจำ',
  },
  {
    id: '2',
    quotationNumber: 'QT-2024-0002',
    customerId: 'C002',
    customerName: 'บริษัท ไทยอุตสาหกรรม จำกัด',
    quotationDate: '2024-01-18',
    validUntil: '2024-02-18',
    status: 'accepted',
    subtotal: 450000,
    taxAmount: 31500,
    totalAmount: 481500,
    currency: 'THB',
    salesPerson: 'สมหญิง รักงาน',
    items: 12,
  },
  {
    id: '3',
    quotationNumber: 'QT-2024-0003',
    customerId: 'C003',
    customerName: 'Global Manufacturing Ltd.',
    quotationDate: '2024-01-20',
    validUntil: '2024-02-20',
    status: 'draft',
    subtotal: 85000,
    taxAmount: 5950,
    totalAmount: 90950,
    currency: 'THB',
    salesPerson: 'สมชาย ใจดี',
    items: 3,
  },
  {
    id: '4',
    quotationNumber: 'QT-2024-0004',
    customerId: 'C004',
    customerName: 'บริษัท สยามเทค จำกัด',
    quotationDate: '2024-01-10',
    validUntil: '2024-01-25',
    status: 'expired',
    subtotal: 220000,
    taxAmount: 15400,
    totalAmount: 235400,
    currency: 'THB',
    salesPerson: 'สมหญิง รักงาน',
    items: 8,
  },
  {
    id: '5',
    quotationNumber: 'QT-2024-0005',
    customerId: 'C005',
    customerName: 'บริษัท อีสเทิร์น พาร์ท จำกัด',
    quotationDate: '2024-01-22',
    validUntil: '2024-02-22',
    status: 'converted',
    subtotal: 680000,
    taxAmount: 47600,
    totalAmount: 727600,
    currency: 'THB',
    salesPerson: 'สมชาย ใจดี',
    items: 15,
    notes: 'แปลงเป็นใบสั่งขาย SO-2024-0005',
  },
];

const statusConfig = {
  draft: {
    label: 'ฉบับร่าง',
    labelEn: 'Draft',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: FileText,
  },
  sent: {
    label: 'ส่งแล้ว',
    labelEn: 'Sent',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: Send,
  },
  accepted: {
    label: 'ยอมรับ',
    labelEn: 'Accepted',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  rejected: {
    label: 'ปฏิเสธ',
    labelEn: 'Rejected',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: XCircle,
  },
  expired: {
    label: 'หมดอายุ',
    labelEn: 'Expired',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: Clock,
  },
  converted: {
    label: 'แปลงแล้ว',
    labelEn: 'Converted',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    icon: FileCheck,
  },
};

export const QuotationListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [quotations] = useState<Quotation[]>(mockQuotations);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);

  const filteredQuotations = quotations.filter((quotation) => {
    const matchesSearch =
      quotation.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || quotation.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewDetail = (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setIsDetailModalOpen(true);
    setShowActions(null);
  };

  const handleConvertToOrder = (quotation: Quotation) => {
    // API call to convert quotation to sales order
    console.log('Converting to order:', quotation.id);
    setShowActions(null);
  };

  const handleSendQuotation = (quotation: Quotation) => {
    // API call to send quotation to customer
    console.log('Sending quotation:', quotation.id);
    setShowActions(null);
  };

  const handleDuplicate = (quotation: Quotation) => {
    // API call to duplicate quotation
    console.log('Duplicating:', quotation.id);
    setShowActions(null);
  };

  const columns = [
    {
      key: 'quotationNumber',
      header: i18n.language === 'th' ? 'เลขที่ใบเสนอราคา' : 'Quotation No.',
      sortable: true,
      render: (value: string, row: Quotation) => (
        <div>
          <div className="font-medium text-primary-600 dark:text-primary-400">{value}</div>
          <div className="text-sm text-gray-500">{row.items} รายการ</div>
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
      key: 'quotationDate',
      header: i18n.language === 'th' ? 'วันที่' : 'Date',
      sortable: true,
      render: (value: string, row: Quotation) => (
        <div>
          <div>{formatDate(value)}</div>
          <div className="text-sm text-gray-500">
            {i18n.language === 'th' ? 'ถึง' : 'Valid until'}: {formatDate(row.validUntil)}
          </div>
        </div>
      ),
    },
    {
      key: 'totalAmount',
      header: i18n.language === 'th' ? 'ยอดรวม' : 'Total',
      sortable: true,
      render: (value: number, row: Quotation) => (
        <div className="text-right">
          <div className="font-medium">{formatCurrency(value, row.currency)}</div>
          <div className="text-sm text-gray-500">
            VAT: {formatCurrency(row.taxAmount, row.currency)}
          </div>
        </div>
      ),
    },
    {
      key: 'salesPerson',
      header: i18n.language === 'th' ? 'พนักงานขาย' : 'Sales Person',
      render: (value: string) => (
        <span className="text-gray-600 dark:text-gray-400">{value}</span>
      ),
    },
    {
      key: 'status',
      header: i18n.language === 'th' ? 'สถานะ' : 'Status',
      render: (value: Quotation['status']) => {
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
      render: (_: unknown, row: Quotation) => (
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
                <button
                  onClick={() => {
                    setSelectedQuotation(row);
                    setIsCreateModalOpen(true);
                    setShowActions(null);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Edit className="w-4 h-4" />
                  {i18n.language === 'th' ? 'แก้ไข' : 'Edit'}
                </button>
                {row.status === 'draft' && (
                  <button
                    onClick={() => handleSendQuotation(row)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Send className="w-4 h-4" />
                    {i18n.language === 'th' ? 'ส่งใบเสนอราคา' : 'Send Quotation'}
                  </button>
                )}
                {row.status === 'accepted' && (
                  <button
                    onClick={() => handleConvertToOrder(row)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <FileCheck className="w-4 h-4" />
                    {i18n.language === 'th' ? 'แปลงเป็นใบสั่งขาย' : 'Convert to Order'}
                  </button>
                )}
                <button
                  onClick={() => handleDuplicate(row)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Copy className="w-4 h-4" />
                  {i18n.language === 'th' ? 'สำเนา' : 'Duplicate'}
                </button>
                <button
                  onClick={() => console.log('Emailing:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Mail className="w-4 h-4" />
                  {i18n.language === 'th' ? 'ส่งอีเมล' : 'Send Email'}
                </button>
                <hr className="my-1 border-gray-200 dark:border-gray-700" />
                <button
                  onClick={() => {
                    console.log('Deleting:', row.id);
                    setShowActions(null);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Trash2 className="w-4 h-4" />
                  {i18n.language === 'th' ? 'ลบ' : 'Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Calculate summary stats
  const totalQuotations = filteredQuotations.length;
  const totalValue = filteredQuotations.reduce((sum, q) => sum + q.totalAmount, 0);
  const acceptedCount = filteredQuotations.filter((q) => q.status === 'accepted').length;
  const pendingCount = filteredQuotations.filter((q) => q.status === 'sent').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.language === 'th' ? 'ใบเสนอราคา' : 'Quotations'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {i18n.language === 'th'
              ? 'จัดการใบเสนอราคาและติดตามสถานะ'
              : 'Manage quotations and track status'}
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {i18n.language === 'th' ? 'สร้างใบเสนอราคา' : 'Create Quotation'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ทั้งหมด' : 'Total'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {totalQuotations}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ยอมรับแล้ว' : 'Accepted'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {acceptedCount}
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
                {i18n.language === 'th' ? 'รอตอบรับ' : 'Pending'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {pendingCount}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'มูลค่ารวม' : 'Total Value'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalValue, 'THB')}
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
              placeholder={i18n.language === 'th' ? 'ค้นหาใบเสนอราคา...' : 'Search quotations...'}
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
              { value: 'accepted', label: i18n.language === 'th' ? 'ยอมรับ' : 'Accepted' },
              { value: 'rejected', label: i18n.language === 'th' ? 'ปฏิเสธ' : 'Rejected' },
              { value: 'expired', label: i18n.language === 'th' ? 'หมดอายุ' : 'Expired' },
              { value: 'converted', label: i18n.language === 'th' ? 'แปลงแล้ว' : 'Converted' },
            ]}
            className="w-full sm:w-48"
          />
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            {i18n.language === 'th' ? 'ตัวกรองเพิ่มเติม' : 'More Filters'}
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
          data={filteredQuotations}
          columns={columns}
          pageSize={10}
          onRowClick={handleViewDetail}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`${i18n.language === 'th' ? 'ใบเสนอราคา' : 'Quotation'}: ${selectedQuotation?.quotationNumber}`}
        size="lg"
      >
        {selectedQuotation && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ลูกค้า' : 'Customer'}
                </label>
                <p className="font-medium">{selectedQuotation.customerName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันที่' : 'Date'}
                </label>
                <p className="font-medium">{formatDate(selectedQuotation.quotationDate)}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'หมดอายุ' : 'Valid Until'}
                </label>
                <p className="font-medium">{formatDate(selectedQuotation.validUntil)}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'พนักงานขาย' : 'Sales Person'}
                </label>
                <p className="font-medium">{selectedQuotation.salesPerson}</p>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">
                  {i18n.language === 'th' ? 'ยอดก่อน VAT' : 'Subtotal'}
                </span>
                <span>{formatCurrency(selectedQuotation.subtotal, selectedQuotation.currency)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">VAT (7%)</span>
                <span>{formatCurrency(selectedQuotation.taxAmount, selectedQuotation.currency)}</span>
              </div>
              <div className="flex justify-between py-2 font-bold text-lg border-t border-gray-200 dark:border-gray-700">
                <span>{i18n.language === 'th' ? 'ยอดรวม' : 'Total'}</span>
                <span className="text-primary-600 dark:text-primary-400">
                  {formatCurrency(selectedQuotation.totalAmount, selectedQuotation.currency)}
                </span>
              </div>
            </div>

            {selectedQuotation.notes && (
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
                </label>
                <p className="mt-1">{selectedQuotation.notes}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                {i18n.language === 'th' ? 'ปิด' : 'Close'}
              </Button>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                {i18n.language === 'th' ? 'ดาวน์โหลด PDF' : 'Download PDF'}
              </Button>
              {selectedQuotation.status === 'accepted' && (
                <Button onClick={() => handleConvertToOrder(selectedQuotation)}>
                  <FileCheck className="w-4 h-4 mr-2" />
                  {i18n.language === 'th' ? 'แปลงเป็นใบสั่งขาย' : 'Convert to Order'}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setSelectedQuotation(null);
        }}
        title={
          selectedQuotation
            ? i18n.language === 'th'
              ? 'แก้ไขใบเสนอราคา'
              : 'Edit Quotation'
            : i18n.language === 'th'
            ? 'สร้างใบเสนอราคาใหม่'
            : 'Create New Quotation'
        }
        size="xl"
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label={i18n.language === 'th' ? 'ลูกค้า' : 'Customer'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกลูกค้า' : 'Select Customer' },
                { value: 'C001', label: 'บริษัท เอบีซี จำกัด' },
                { value: 'C002', label: 'บริษัท ไทยอุตสาหกรรม จำกัด' },
                { value: 'C003', label: 'Global Manufacturing Ltd.' },
              ]}
              defaultValue={selectedQuotation?.customerId || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'วันที่' : 'Date'}
              type="date"
              defaultValue={selectedQuotation?.quotationDate || new Date().toISOString().split('T')[0]}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'วันหมดอายุ' : 'Valid Until'}
              type="date"
              defaultValue={selectedQuotation?.validUntil}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'พนักงานขาย' : 'Sales Person'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกพนักงาน' : 'Select Sales Person' },
                { value: 'สมชาย ใจดี', label: 'สมชาย ใจดี' },
                { value: 'สมหญิง รักงาน', label: 'สมหญิง รักงาน' },
              ]}
              defaultValue={selectedQuotation?.salesPerson || ''}
            />
          </div>

          {/* Line Items placeholder */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <h3 className="font-medium mb-4">
              {i18n.language === 'th' ? 'รายการสินค้า' : 'Line Items'}
            </h3>
            <div className="text-center py-8 text-gray-500">
              <Plus className="w-8 h-8 mx-auto mb-2" />
              <p>{i18n.language === 'th' ? 'คลิกเพื่อเพิ่มรายการ' : 'Click to add items'}</p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsCreateModalOpen(false);
                setSelectedQuotation(null);
              }}
            >
              {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
            </Button>
            <Button type="button" variant="outline">
              {i18n.language === 'th' ? 'บันทึกฉบับร่าง' : 'Save Draft'}
            </Button>
            <Button type="submit">
              {i18n.language === 'th' ? 'บันทึกและส่ง' : 'Save & Send'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default QuotationListPage;
