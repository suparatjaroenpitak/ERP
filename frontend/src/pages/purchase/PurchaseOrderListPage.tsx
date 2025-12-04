import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShoppingCart,
  Plus,
  Search,
  Filter,
  Download,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Package,
  Truck,
  FileText,
  Send,
  AlertTriangle,
  Copy,
} from 'lucide-react';
import { Button, Input, Select, Card, Modal, DataTable } from '../../components/ui';
import { formatCurrency, formatDate } from '../../lib/utils';

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDate: string;
  status: 'draft' | 'pending' | 'approved' | 'sent' | 'partial' | 'received' | 'cancelled';
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  receivedAmount: number;
  currency: string;
  warehouse: string;
  requestedBy: string;
  approvedBy?: string;
  items: number;
  notes?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
}

const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: '1',
    poNumber: 'PO-2024-0001',
    supplierId: 'SUP-001',
    supplierName: 'บริษัท วัตถุดิบไทย จำกัด',
    orderDate: '2024-01-15',
    expectedDate: '2024-01-25',
    status: 'received',
    subtotal: 250000,
    taxAmount: 17500,
    totalAmount: 267500,
    receivedAmount: 267500,
    currency: 'THB',
    warehouse: 'คลังสินค้าหลัก',
    requestedBy: 'สมชาย ใจดี',
    approvedBy: 'ผู้จัดการฝ่ายจัดซื้อ',
    items: 8,
    priority: 'normal',
  },
  {
    id: '2',
    poNumber: 'PO-2024-0002',
    supplierId: 'SUP-002',
    supplierName: 'Global Parts International',
    orderDate: '2024-01-18',
    expectedDate: '2024-02-05',
    status: 'sent',
    subtotal: 850000,
    taxAmount: 59500,
    totalAmount: 909500,
    receivedAmount: 0,
    currency: 'THB',
    warehouse: 'คลังอะไหล่',
    requestedBy: 'สมหญิง รักงาน',
    approvedBy: 'ผู้จัดการฝ่ายจัดซื้อ',
    items: 15,
    priority: 'high',
    notes: 'ด่วน - ต้องใช้ในการผลิต',
  },
  {
    id: '3',
    poNumber: 'PO-2024-0003',
    supplierId: 'SUP-003',
    supplierName: 'บริษัท บรรจุภัณฑ์สยาม จำกัด',
    orderDate: '2024-01-20',
    expectedDate: '2024-01-28',
    status: 'partial',
    subtotal: 180000,
    taxAmount: 12600,
    totalAmount: 192600,
    receivedAmount: 96300,
    currency: 'THB',
    warehouse: 'คลังสินค้าหลัก',
    requestedBy: 'วิภา จันทร์ดี',
    approvedBy: 'ผู้จัดการฝ่ายจัดซื้อ',
    items: 5,
    priority: 'normal',
    notes: 'รับของแล้วบางส่วน รอส่งครั้งที่ 2',
  },
  {
    id: '4',
    poNumber: 'PO-2024-0004',
    supplierId: 'SUP-001',
    supplierName: 'บริษัท วัตถุดิบไทย จำกัด',
    orderDate: '2024-01-22',
    expectedDate: '2024-02-01',
    status: 'approved',
    subtotal: 450000,
    taxAmount: 31500,
    totalAmount: 481500,
    receivedAmount: 0,
    currency: 'THB',
    warehouse: 'คลังสินค้าหลัก',
    requestedBy: 'สมชาย ใจดี',
    approvedBy: 'ผู้จัดการฝ่ายจัดซื้อ',
    items: 12,
    priority: 'urgent',
  },
  {
    id: '5',
    poNumber: 'PO-2024-0005',
    supplierId: 'SUP-004',
    supplierName: 'China Steel Manufacturing',
    orderDate: '2024-01-23',
    expectedDate: '2024-02-15',
    status: 'draft',
    subtotal: 1200000,
    taxAmount: 84000,
    totalAmount: 1284000,
    receivedAmount: 0,
    currency: 'THB',
    warehouse: 'คลังวัตถุดิบ',
    requestedBy: 'ประยุทธ์ ช่างเก่ง',
    items: 3,
    priority: 'low',
  },
  {
    id: '6',
    poNumber: 'PO-2024-0006',
    supplierId: 'SUP-002',
    supplierName: 'Global Parts International',
    orderDate: '2024-01-24',
    expectedDate: '2024-02-10',
    status: 'pending',
    subtotal: 350000,
    taxAmount: 24500,
    totalAmount: 374500,
    receivedAmount: 0,
    currency: 'THB',
    warehouse: 'คลังอะไหล่',
    requestedBy: 'สมหญิง รักงาน',
    items: 8,
    priority: 'normal',
    notes: 'รออนุมัติจากผู้จัดการ',
  },
];

const statusConfig = {
  draft: {
    label: 'ฉบับร่าง',
    labelEn: 'Draft',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: FileText,
  },
  pending: {
    label: 'รออนุมัติ',
    labelEn: 'Pending',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: Clock,
  },
  approved: {
    label: 'อนุมัติแล้ว',
    labelEn: 'Approved',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: CheckCircle,
  },
  sent: {
    label: 'ส่งแล้ว',
    labelEn: 'Sent',
    color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
    icon: Send,
  },
  partial: {
    label: 'รับบางส่วน',
    labelEn: 'Partial',
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
    icon: Package,
  },
  received: {
    label: 'รับครบ',
    labelEn: 'Received',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  cancelled: {
    label: 'ยกเลิก',
    labelEn: 'Cancelled',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: XCircle,
  },
};

const priorityConfig = {
  low: {
    label: 'ต่ำ',
    labelEn: 'Low',
    color: 'text-gray-500',
  },
  normal: {
    label: 'ปกติ',
    labelEn: 'Normal',
    color: 'text-blue-500',
  },
  high: {
    label: 'สูง',
    labelEn: 'High',
    color: 'text-orange-500',
  },
  urgent: {
    label: 'ด่วนมาก',
    labelEn: 'Urgent',
    color: 'text-red-500',
  },
};

export const PurchaseOrderListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [purchaseOrders] = useState<PurchaseOrder[]>(mockPurchaseOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);

  const filteredPOs = purchaseOrders.filter((po) => {
    const matchesSearch =
      po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      po.supplierName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || po.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewDetail = (po: PurchaseOrder) => {
    setSelectedPO(po);
    setIsDetailModalOpen(true);
    setShowActions(null);
  };

  const handleApprove = (po: PurchaseOrder) => {
    console.log('Approving:', po.id);
    setShowActions(null);
  };

  const handleSend = (po: PurchaseOrder) => {
    console.log('Sending to supplier:', po.id);
    setShowActions(null);
  };

  const handleReceive = (po: PurchaseOrder) => {
    console.log('Receive goods:', po.id);
    setShowActions(null);
  };

  const columns = [
    {
      key: 'poNumber',
      header: i18n.language === 'th' ? 'เลขที่ใบสั่งซื้อ' : 'PO Number',
      sortable: true,
      render: (value: string, row: PurchaseOrder) => (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-primary-600 dark:text-primary-400">{value}</span>
            {row.priority === 'urgent' && (
              <AlertTriangle className="w-4 h-4 text-red-500" />
            )}
            {row.priority === 'high' && (
              <AlertTriangle className="w-4 h-4 text-orange-500" />
            )}
          </div>
          <div className="text-sm text-gray-500">{row.items} รายการ</div>
        </div>
      ),
    },
    {
      key: 'supplierName',
      header: i18n.language === 'th' ? 'ผู้จำหน่าย' : 'Supplier',
      sortable: true,
      render: (value: string) => (
        <span className="text-gray-900 dark:text-white">{value}</span>
      ),
    },
    {
      key: 'orderDate',
      header: i18n.language === 'th' ? 'วันที่สั่งซื้อ' : 'Order Date',
      sortable: true,
      render: (value: string, row: PurchaseOrder) => (
        <div>
          <div>{formatDate(value)}</div>
          <div className="text-sm text-gray-500">
            {i18n.language === 'th' ? 'คาดว่าจะได้รับ' : 'Expected'}: {formatDate(row.expectedDate)}
          </div>
        </div>
      ),
    },
    {
      key: 'warehouse',
      header: i18n.language === 'th' ? 'คลังสินค้า' : 'Warehouse',
      render: (value: string) => (
        <span className="text-gray-600 dark:text-gray-400">{value}</span>
      ),
    },
    {
      key: 'totalAmount',
      header: i18n.language === 'th' ? 'ยอดรวม' : 'Total',
      sortable: true,
      render: (value: number, row: PurchaseOrder) => (
        <div className="text-right">
          <div className="font-medium">{formatCurrency(value, row.currency)}</div>
          {row.receivedAmount > 0 && row.receivedAmount < value && (
            <div className="text-sm text-green-600 dark:text-green-400">
              {i18n.language === 'th' ? 'รับแล้ว' : 'Received'}: {formatCurrency(row.receivedAmount, row.currency)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'requestedBy',
      header: i18n.language === 'th' ? 'ผู้ขอซื้อ' : 'Requested By',
      render: (value: string) => (
        <span className="text-gray-600 dark:text-gray-400">{value}</span>
      ),
    },
    {
      key: 'status',
      header: i18n.language === 'th' ? 'สถานะ' : 'Status',
      render: (value: PurchaseOrder['status']) => {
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
      render: (_: unknown, row: PurchaseOrder) => (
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
                {row.status === 'draft' && (
                  <button
                    onClick={() => {
                      setSelectedPO(row);
                      setIsCreateModalOpen(true);
                      setShowActions(null);
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Edit className="w-4 h-4" />
                    {i18n.language === 'th' ? 'แก้ไข' : 'Edit'}
                  </button>
                )}
                {row.status === 'pending' && (
                  <button
                    onClick={() => handleApprove(row)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <CheckCircle className="w-4 h-4" />
                    {i18n.language === 'th' ? 'อนุมัติ' : 'Approve'}
                  </button>
                )}
                {row.status === 'approved' && (
                  <button
                    onClick={() => handleSend(row)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Send className="w-4 h-4" />
                    {i18n.language === 'th' ? 'ส่งให้ผู้จำหน่าย' : 'Send to Supplier'}
                  </button>
                )}
                {(row.status === 'sent' || row.status === 'partial') && (
                  <button
                    onClick={() => handleReceive(row)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Package className="w-4 h-4" />
                    {i18n.language === 'th' ? 'บันทึกรับของ' : 'Receive Goods'}
                  </button>
                )}
                <button
                  onClick={() => {
                    console.log('Duplicating:', row.id);
                    setShowActions(null);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Copy className="w-4 h-4" />
                  {i18n.language === 'th' ? 'สำเนา' : 'Duplicate'}
                </button>
                {(row.status === 'draft' || row.status === 'pending') && (
                  <>
                    <hr className="my-1 border-gray-200 dark:border-gray-700" />
                    <button
                      onClick={() => {
                        console.log('Cancelling:', row.id);
                        setShowActions(null);
                      }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Trash2 className="w-4 h-4" />
                      {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Calculate summary stats
  const totalPOs = filteredPOs.length;
  const pendingApproval = filteredPOs.filter((po) => po.status === 'pending').length;
  const awaitingDelivery = filteredPOs.filter((po) => po.status === 'sent' || po.status === 'approved').length;
  const totalValue = filteredPOs.reduce((sum, po) => sum + po.totalAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.language === 'th' ? 'ใบสั่งซื้อ' : 'Purchase Orders'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {i18n.language === 'th'
              ? 'จัดการใบสั่งซื้อและติดตามการรับสินค้า'
              : 'Manage purchase orders and track deliveries'}
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {i18n.language === 'th' ? 'สร้างใบสั่งซื้อ' : 'Create PO'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <ShoppingCart className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ใบสั่งซื้อทั้งหมด' : 'Total POs'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {totalPOs}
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
                {i18n.language === 'th' ? 'รออนุมัติ' : 'Pending Approval'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {pendingApproval}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
              <Truck className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'รอรับสินค้า' : 'Awaiting Delivery'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {awaitingDelivery}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <Package className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ยอดสั่งซื้อรวม' : 'Total Value'}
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
              placeholder={i18n.language === 'th' ? 'ค้นหาใบสั่งซื้อ...' : 'Search POs...'}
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
              { value: 'pending', label: i18n.language === 'th' ? 'รออนุมัติ' : 'Pending' },
              { value: 'approved', label: i18n.language === 'th' ? 'อนุมัติแล้ว' : 'Approved' },
              { value: 'sent', label: i18n.language === 'th' ? 'ส่งแล้ว' : 'Sent' },
              { value: 'partial', label: i18n.language === 'th' ? 'รับบางส่วน' : 'Partial' },
              { value: 'received', label: i18n.language === 'th' ? 'รับครบ' : 'Received' },
              { value: 'cancelled', label: i18n.language === 'th' ? 'ยกเลิก' : 'Cancelled' },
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
          data={filteredPOs}
          columns={columns}
          pageSize={10}
          onRowClick={handleViewDetail}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`${i18n.language === 'th' ? 'ใบสั่งซื้อ' : 'Purchase Order'}: ${selectedPO?.poNumber}`}
        size="lg"
      >
        {selectedPO && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {(() => {
                  const config = statusConfig[selectedPO.status];
                  const Icon = config.icon;
                  return (
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
                      <Icon className="w-4 h-4" />
                      {i18n.language === 'th' ? config.label : config.labelEn}
                    </span>
                  );
                })()}
                <span className={`text-sm font-medium ${priorityConfig[selectedPO.priority].color}`}>
                  {i18n.language === 'th' ? priorityConfig[selectedPO.priority].label : priorityConfig[selectedPO.priority].labelEn}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ผู้จำหน่าย' : 'Supplier'}
                </label>
                <p className="font-medium">{selectedPO.supplierName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันที่สั่งซื้อ' : 'Order Date'}
                </label>
                <p className="font-medium">{formatDate(selectedPO.orderDate)}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันที่คาดว่าจะได้รับ' : 'Expected Date'}
                </label>
                <p className="font-medium">{formatDate(selectedPO.expectedDate)}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'คลังสินค้า' : 'Warehouse'}
                </label>
                <p className="font-medium">{selectedPO.warehouse}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ผู้ขอซื้อ' : 'Requested By'}
                </label>
                <p className="font-medium">{selectedPO.requestedBy}</p>
              </div>
              {selectedPO.approvedBy && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'อนุมัติโดย' : 'Approved By'}
                  </label>
                  <p className="font-medium">{selectedPO.approvedBy}</p>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">
                  {i18n.language === 'th' ? 'ยอดก่อน VAT' : 'Subtotal'}
                </span>
                <span>{formatCurrency(selectedPO.subtotal, selectedPO.currency)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">VAT (7%)</span>
                <span>{formatCurrency(selectedPO.taxAmount, selectedPO.currency)}</span>
              </div>
              <div className="flex justify-between py-2 font-bold text-lg border-t border-gray-200 dark:border-gray-700">
                <span>{i18n.language === 'th' ? 'ยอดรวม' : 'Total'}</span>
                <span>{formatCurrency(selectedPO.totalAmount, selectedPO.currency)}</span>
              </div>
              {selectedPO.receivedAmount > 0 && (
                <div className="flex justify-between py-2 text-green-600 dark:text-green-400">
                  <span>{i18n.language === 'th' ? 'รับของแล้ว' : 'Received'}</span>
                  <span>{formatCurrency(selectedPO.receivedAmount, selectedPO.currency)}</span>
                </div>
              )}
              {selectedPO.receivedAmount < selectedPO.totalAmount && (
                <div className="flex justify-between py-2 text-orange-600 dark:text-orange-400 font-medium">
                  <span>{i18n.language === 'th' ? 'คงค้าง' : 'Remaining'}</span>
                  <span>{formatCurrency(selectedPO.totalAmount - selectedPO.receivedAmount, selectedPO.currency)}</span>
                </div>
              )}
            </div>

            {selectedPO.notes && (
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
                </label>
                <p className="mt-1">{selectedPO.notes}</p>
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
              {(selectedPO.status === 'sent' || selectedPO.status === 'partial') && (
                <Button onClick={() => handleReceive(selectedPO)}>
                  <Package className="w-4 h-4 mr-2" />
                  {i18n.language === 'th' ? 'บันทึกรับของ' : 'Receive Goods'}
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
          setSelectedPO(null);
        }}
        title={
          selectedPO
            ? i18n.language === 'th'
              ? 'แก้ไขใบสั่งซื้อ'
              : 'Edit Purchase Order'
            : i18n.language === 'th'
            ? 'สร้างใบสั่งซื้อใหม่'
            : 'Create New Purchase Order'
        }
        size="xl"
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label={i18n.language === 'th' ? 'ผู้จำหน่าย' : 'Supplier'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกผู้จำหน่าย' : 'Select Supplier' },
                { value: 'SUP-001', label: 'บริษัท วัตถุดิบไทย จำกัด' },
                { value: 'SUP-002', label: 'Global Parts International' },
                { value: 'SUP-003', label: 'บริษัท บรรจุภัณฑ์สยาม จำกัด' },
              ]}
              defaultValue={selectedPO?.supplierId || ''}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'คลังสินค้า' : 'Warehouse'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกคลังสินค้า' : 'Select Warehouse' },
                { value: 'คลังสินค้าหลัก', label: 'คลังสินค้าหลัก' },
                { value: 'คลังอะไหล่', label: 'คลังอะไหล่' },
                { value: 'คลังวัตถุดิบ', label: 'คลังวัตถุดิบ' },
              ]}
              defaultValue={selectedPO?.warehouse || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'วันที่สั่งซื้อ' : 'Order Date'}
              type="date"
              defaultValue={selectedPO?.orderDate || new Date().toISOString().split('T')[0]}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'วันที่คาดว่าจะได้รับ' : 'Expected Date'}
              type="date"
              defaultValue={selectedPO?.expectedDate}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'ความสำคัญ' : 'Priority'}
              options={[
                { value: 'low', label: i18n.language === 'th' ? 'ต่ำ' : 'Low' },
                { value: 'normal', label: i18n.language === 'th' ? 'ปกติ' : 'Normal' },
                { value: 'high', label: i18n.language === 'th' ? 'สูง' : 'High' },
                { value: 'urgent', label: i18n.language === 'th' ? 'ด่วนมาก' : 'Urgent' },
              ]}
              defaultValue={selectedPO?.priority || 'normal'}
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
                setSelectedPO(null);
              }}
            >
              {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
            </Button>
            <Button type="button" variant="outline">
              {i18n.language === 'th' ? 'บันทึกฉบับร่าง' : 'Save Draft'}
            </Button>
            <Button type="submit">
              {i18n.language === 'th' ? 'ส่งขออนุมัติ' : 'Submit for Approval'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PurchaseOrderListPage;
