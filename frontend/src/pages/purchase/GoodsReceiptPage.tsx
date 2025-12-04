import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Package,
  Plus,
  Search,
  Filter,
  Download,
  MoreVertical,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
  FileText,
  AlertTriangle,
  Camera,
  Clipboard,
  Box,
  BarChart3,
} from 'lucide-react';
import { Button, Input, Select, Card, Modal, DataTable, Textarea } from '../../components/ui';
import { formatDate } from '../../lib/utils';

interface GoodsReceipt {
  id: string;
  grNumber: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  receiptDate: string;
  status: 'pending' | 'inspecting' | 'approved' | 'partial' | 'rejected';
  warehouse: string;
  receivedBy: string;
  inspectedBy?: string;
  totalItems: number;
  acceptedItems: number;
  rejectedItems: number;
  deliveryNote?: string;
  vehicleNo?: string;
  notes?: string;
  items: GoodsReceiptItem[];
}

interface GoodsReceiptItem {
  id: string;
  itemCode: string;
  itemName: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  unit: string;
  batchNo?: string;
  expiryDate?: string;
  location?: string;
  inspectionStatus: 'pending' | 'passed' | 'failed' | 'partial';
  notes?: string;
}

const mockGoodsReceipts: GoodsReceipt[] = [
  {
    id: '1',
    grNumber: 'GR-2024-0001',
    poNumber: 'PO-2024-0001',
    supplierId: 'SUP-001',
    supplierName: 'บริษัท วัตถุดิบไทย จำกัด',
    receiptDate: '2024-01-25',
    status: 'approved',
    warehouse: 'คลังสินค้าหลัก',
    receivedBy: 'สมชาย ใจดี',
    inspectedBy: 'วิภา จันทร์ดี',
    totalItems: 8,
    acceptedItems: 8,
    rejectedItems: 0,
    deliveryNote: 'DN-2024-0125',
    vehicleNo: 'กท-1234',
    items: [
      {
        id: '1-1',
        itemCode: 'RM-001',
        itemName: 'เหล็กแผ่น 3mm',
        orderedQty: 100,
        receivedQty: 100,
        acceptedQty: 100,
        rejectedQty: 0,
        unit: 'แผ่น',
        batchNo: 'B2024-001',
        location: 'A-01-01',
        inspectionStatus: 'passed',
      },
      {
        id: '1-2',
        itemCode: 'RM-002',
        itemName: 'สารเคมี ABC',
        orderedQty: 50,
        receivedQty: 50,
        acceptedQty: 50,
        rejectedQty: 0,
        unit: 'กก.',
        batchNo: 'B2024-002',
        expiryDate: '2025-12-31',
        location: 'B-02-01',
        inspectionStatus: 'passed',
      },
    ],
  },
  {
    id: '2',
    grNumber: 'GR-2024-0002',
    poNumber: 'PO-2024-0003',
    supplierId: 'SUP-003',
    supplierName: 'บริษัท บรรจุภัณฑ์สยาม จำกัด',
    receiptDate: '2024-01-28',
    status: 'partial',
    warehouse: 'คลังสินค้าหลัก',
    receivedBy: 'สมหญิง รักงาน',
    inspectedBy: 'สมชาย ใจดี',
    totalItems: 5,
    acceptedItems: 3,
    rejectedItems: 2,
    deliveryNote: 'DN-2024-0128',
    vehicleNo: 'กข-5678',
    notes: 'บางรายการไม่ผ่านการตรวจสอบคุณภาพ',
    items: [
      {
        id: '2-1',
        itemCode: 'PK-001',
        itemName: 'กล่องกระดาษ Size A',
        orderedQty: 1000,
        receivedQty: 1000,
        acceptedQty: 1000,
        rejectedQty: 0,
        unit: 'ชิ้น',
        batchNo: 'B2024-003',
        location: 'C-01-01',
        inspectionStatus: 'passed',
      },
      {
        id: '2-2',
        itemCode: 'PK-002',
        itemName: 'ถุงพลาสติก 100x150',
        orderedQty: 500,
        receivedQty: 500,
        acceptedQty: 300,
        rejectedQty: 200,
        unit: 'ม้วน',
        location: 'C-02-01',
        inspectionStatus: 'partial',
        notes: 'พบรอยฉีกขาด 200 ม้วน',
      },
    ],
  },
  {
    id: '3',
    grNumber: 'GR-2024-0003',
    poNumber: 'PO-2024-0002',
    supplierId: 'SUP-002',
    supplierName: 'Global Parts International',
    receiptDate: '2024-01-30',
    status: 'inspecting',
    warehouse: 'คลังอะไหล่',
    receivedBy: 'ประยุทธ์ ช่างเก่ง',
    totalItems: 15,
    acceptedItems: 0,
    rejectedItems: 0,
    deliveryNote: 'DN-2024-0130',
    vehicleNo: 'Container-ABC123',
    notes: 'อยู่ระหว่างการตรวจสอบคุณภาพ',
    items: [],
  },
  {
    id: '4',
    grNumber: 'GR-2024-0004',
    poNumber: 'PO-2024-0006',
    supplierId: 'SUP-002',
    supplierName: 'Global Parts International',
    receiptDate: '2024-01-31',
    status: 'pending',
    warehouse: 'คลังอะไหล่',
    receivedBy: 'สมชาย ใจดี',
    totalItems: 8,
    acceptedItems: 0,
    rejectedItems: 0,
    notes: 'รอตรวจรับ',
    items: [],
  },
  {
    id: '5',
    grNumber: 'GR-2024-0005',
    poNumber: 'PO-2024-0007',
    supplierId: 'SUP-004',
    supplierName: 'China Steel Manufacturing',
    receiptDate: '2024-02-01',
    status: 'rejected',
    warehouse: 'คลังวัตถุดิบ',
    receivedBy: 'สมหญิง รักงาน',
    inspectedBy: 'วิภา จันทร์ดี',
    totalItems: 3,
    acceptedItems: 0,
    rejectedItems: 3,
    vehicleNo: 'Container-XYZ789',
    notes: 'สินค้าเสียหายจากการขนส่ง ปฏิเสธทั้งหมด',
    items: [],
  },
];

const statusConfig = {
  pending: {
    label: 'รอตรวจรับ',
    labelEn: 'Pending',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: Clock,
  },
  inspecting: {
    label: 'กำลังตรวจสอบ',
    labelEn: 'Inspecting',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: Clipboard,
  },
  approved: {
    label: 'อนุมัติ',
    labelEn: 'Approved',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  partial: {
    label: 'รับบางส่วน',
    labelEn: 'Partial',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: AlertTriangle,
  },
  rejected: {
    label: 'ปฏิเสธ',
    labelEn: 'Rejected',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: XCircle,
  },
};

export const GoodsReceiptPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [goodsReceipts] = useState<GoodsReceipt[]>(mockGoodsReceipts);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedGR, setSelectedGR] = useState<GoodsReceipt | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);

  const filteredGRs = goodsReceipts.filter((gr) => {
    const matchesSearch =
      gr.grNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      gr.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      gr.supplierName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || gr.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewDetail = (gr: GoodsReceipt) => {
    setSelectedGR(gr);
    setIsDetailModalOpen(true);
    setShowActions(null);
  };

  const handleStartInspection = (gr: GoodsReceipt) => {
    console.log('Starting inspection:', gr.id);
    setShowActions(null);
  };

  const handleApprove = (gr: GoodsReceipt) => {
    console.log('Approving:', gr.id);
    setShowActions(null);
  };

  const columns = [
    {
      key: 'grNumber',
      header: i18n.language === 'th' ? 'เลขที่ใบรับของ' : 'GR Number',
      sortable: true,
      render: (value: string, row: GoodsReceipt) => (
        <div>
          <div className="font-medium text-primary-600 dark:text-primary-400">{value}</div>
          <div className="text-sm text-gray-500">PO: {row.poNumber}</div>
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
      key: 'receiptDate',
      header: i18n.language === 'th' ? 'วันที่รับ' : 'Receipt Date',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    {
      key: 'warehouse',
      header: i18n.language === 'th' ? 'คลังสินค้า' : 'Warehouse',
      render: (value: string) => (
        <span className="text-gray-600 dark:text-gray-400">{value}</span>
      ),
    },
    {
      key: 'totalItems',
      header: i18n.language === 'th' ? 'รายการ' : 'Items',
      render: (value: number, row: GoodsReceipt) => (
        <div className="text-center">
          <div className="font-medium">{value} รายการ</div>
          {row.status === 'approved' || row.status === 'partial' ? (
            <div className="text-sm">
              <span className="text-green-600">{row.acceptedItems} ผ่าน</span>
              {row.rejectedItems > 0 && (
                <span className="text-red-600 ml-2">{row.rejectedItems} ไม่ผ่าน</span>
              )}
            </div>
          ) : null}
        </div>
      ),
    },
    {
      key: 'receivedBy',
      header: i18n.language === 'th' ? 'ผู้รับของ' : 'Received By',
      render: (value: string) => (
        <span className="text-gray-600 dark:text-gray-400">{value}</span>
      ),
    },
    {
      key: 'status',
      header: i18n.language === 'th' ? 'สถานะ' : 'Status',
      render: (value: GoodsReceipt['status']) => {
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
      render: (_: unknown, row: GoodsReceipt) => (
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
                {row.status === 'pending' && (
                  <button
                    onClick={() => handleStartInspection(row)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Clipboard className="w-4 h-4" />
                    {i18n.language === 'th' ? 'เริ่มตรวจสอบ' : 'Start Inspection'}
                  </button>
                )}
                {row.status === 'inspecting' && (
                  <button
                    onClick={() => handleApprove(row)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <CheckCircle className="w-4 h-4" />
                    {i18n.language === 'th' ? 'อนุมัติรับของ' : 'Approve Receipt'}
                  </button>
                )}
                <button
                  onClick={() => console.log('Print:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <FileText className="w-4 h-4" />
                  {i18n.language === 'th' ? 'พิมพ์' : 'Print'}
                </button>
                <button
                  onClick={() => console.log('Take photo:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Camera className="w-4 h-4" />
                  {i18n.language === 'th' ? 'ถ่ายภาพ' : 'Take Photo'}
                </button>
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Calculate summary stats
  const totalGRs = filteredGRs.length;
  const pendingInspection = filteredGRs.filter((gr) => gr.status === 'pending' || gr.status === 'inspecting').length;
  const approvedToday = filteredGRs.filter(
    (gr) => gr.status === 'approved' && gr.receiptDate === new Date().toISOString().split('T')[0]
  ).length;
  const rejectedCount = filteredGRs.filter((gr) => gr.status === 'rejected').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.language === 'th' ? 'รับสินค้า' : 'Goods Receipt'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {i18n.language === 'th'
              ? 'บันทึกการรับสินค้าและตรวจสอบคุณภาพ'
              : 'Record goods receipt and quality inspection'}
          </p>
        </div>
        <Button onClick={() => setIsReceiveModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {i18n.language === 'th' ? 'รับสินค้าใหม่' : 'New Receipt'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'การรับทั้งหมด' : 'Total Receipts'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {totalGRs}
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
                {i18n.language === 'th' ? 'รอตรวจสอบ' : 'Pending Inspection'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {pendingInspection}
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
                {i18n.language === 'th' ? 'อนุมัติวันนี้' : 'Approved Today'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {approvedToday}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ปฏิเสธ' : 'Rejected'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {rejectedCount}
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
              placeholder={i18n.language === 'th' ? 'ค้นหาใบรับสินค้า...' : 'Search receipts...'}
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
              { value: 'pending', label: i18n.language === 'th' ? 'รอตรวจรับ' : 'Pending' },
              { value: 'inspecting', label: i18n.language === 'th' ? 'กำลังตรวจสอบ' : 'Inspecting' },
              { value: 'approved', label: i18n.language === 'th' ? 'อนุมัติ' : 'Approved' },
              { value: 'partial', label: i18n.language === 'th' ? 'รับบางส่วน' : 'Partial' },
              { value: 'rejected', label: i18n.language === 'th' ? 'ปฏิเสธ' : 'Rejected' },
            ]}
            className="w-full sm:w-48"
          />
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            {i18n.language === 'th' ? 'ตัวกรองเพิ่มเติม' : 'More Filters'}
          </Button>
          <Button variant="outline">
            <BarChart3 className="w-4 h-4 mr-2" />
            {i18n.language === 'th' ? 'รายงาน' : 'Reports'}
          </Button>
        </div>
      </Card>

      {/* Data Table */}
      <Card>
        <DataTable
          data={filteredGRs}
          columns={columns}
          pageSize={10}
          onRowClick={handleViewDetail}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`${i18n.language === 'th' ? 'ใบรับสินค้า' : 'Goods Receipt'}: ${selectedGR?.grNumber}`}
        size="xl"
      >
        {selectedGR && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'อ้างอิงใบสั่งซื้อ' : 'PO Reference'}
                </p>
                <p className="font-medium text-primary-600 dark:text-primary-400">
                  {selectedGR.poNumber}
                </p>
              </div>
              {(() => {
                const config = statusConfig[selectedGR.status];
                const Icon = config.icon;
                return (
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
                    <Icon className="w-4 h-4" />
                    {i18n.language === 'th' ? config.label : config.labelEn}
                  </span>
                );
              })()}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ผู้จำหน่าย' : 'Supplier'}
                </label>
                <p className="font-medium">{selectedGR.supplierName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันที่รับ' : 'Receipt Date'}
                </label>
                <p className="font-medium">{formatDate(selectedGR.receiptDate)}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'คลังสินค้า' : 'Warehouse'}
                </label>
                <p className="font-medium">{selectedGR.warehouse}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ผู้รับของ' : 'Received By'}
                </label>
                <p className="font-medium">{selectedGR.receivedBy}</p>
              </div>
              {selectedGR.inspectedBy && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'ผู้ตรวจสอบ' : 'Inspected By'}
                  </label>
                  <p className="font-medium">{selectedGR.inspectedBy}</p>
                </div>
              )}
              {selectedGR.deliveryNote && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'เลขที่ใบส่งของ' : 'Delivery Note'}
                  </label>
                  <p className="font-medium">{selectedGR.deliveryNote}</p>
                </div>
              )}
              {selectedGR.vehicleNo && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'ทะเบียนรถ' : 'Vehicle No.'}
                  </label>
                  <p className="font-medium">{selectedGR.vehicleNo}</p>
                </div>
              )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {selectedGR.totalItems}
                </p>
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'รายการทั้งหมด' : 'Total Items'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {selectedGR.acceptedItems}
                </p>
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ผ่าน QC' : 'Accepted'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {selectedGR.rejectedItems}
                </p>
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ไม่ผ่าน QC' : 'Rejected'}
                </p>
              </div>
            </div>

            {/* Items List */}
            {selectedGR.items.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">
                  {i18n.language === 'th' ? 'รายการสินค้า' : 'Line Items'}
                </h4>
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'รหัส' : 'Code'}
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'รายการ' : 'Item'}
                        </th>
                        <th className="px-4 py-2 text-right text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'สั่งซื้อ' : 'Ordered'}
                        </th>
                        <th className="px-4 py-2 text-right text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'รับ' : 'Received'}
                        </th>
                        <th className="px-4 py-2 text-right text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'ผ่าน' : 'Accepted'}
                        </th>
                        <th className="px-4 py-2 text-center text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'สถานะ' : 'Status'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {selectedGR.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2 text-sm font-medium text-primary-600 dark:text-primary-400">
                            {item.itemCode}
                          </td>
                          <td className="px-4 py-2">
                            <div className="text-sm font-medium">{item.itemName}</div>
                            {item.batchNo && (
                              <div className="text-xs text-gray-500">Batch: {item.batchNo}</div>
                            )}
                            {item.location && (
                              <div className="text-xs text-gray-500">Location: {item.location}</div>
                            )}
                          </td>
                          <td className="px-4 py-2 text-right text-sm">
                            {item.orderedQty} {item.unit}
                          </td>
                          <td className="px-4 py-2 text-right text-sm">
                            {item.receivedQty} {item.unit}
                          </td>
                          <td className="px-4 py-2 text-right text-sm">
                            <span className="text-green-600">{item.acceptedQty}</span>
                            {item.rejectedQty > 0 && (
                              <span className="text-red-600 ml-1">({item.rejectedQty} ไม่ผ่าน)</span>
                            )}
                          </td>
                          <td className="px-4 py-2 text-center">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                item.inspectionStatus === 'passed'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                  : item.inspectionStatus === 'failed'
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                  : item.inspectionStatus === 'partial'
                                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                              }`}
                            >
                              {item.inspectionStatus === 'passed'
                                ? i18n.language === 'th'
                                  ? 'ผ่าน'
                                  : 'Passed'
                                : item.inspectionStatus === 'failed'
                                ? i18n.language === 'th'
                                  ? 'ไม่ผ่าน'
                                  : 'Failed'
                                : item.inspectionStatus === 'partial'
                                ? i18n.language === 'th'
                                  ? 'บางส่วน'
                                  : 'Partial'
                                : i18n.language === 'th'
                                ? 'รอตรวจ'
                                : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedGR.notes && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 p-4 rounded-lg">
                <label className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
                  {i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
                </label>
                <p className="mt-1 text-yellow-800 dark:text-yellow-300">{selectedGR.notes}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                {i18n.language === 'th' ? 'ปิด' : 'Close'}
              </Button>
              <Button variant="outline">
                <FileText className="w-4 h-4 mr-2" />
                {i18n.language === 'th' ? 'พิมพ์' : 'Print'}
              </Button>
              {selectedGR.status === 'inspecting' && (
                <Button onClick={() => handleApprove(selectedGR)}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {i18n.language === 'th' ? 'อนุมัติรับของ' : 'Approve Receipt'}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* New Receipt Modal */}
      <Modal
        isOpen={isReceiveModalOpen}
        onClose={() => setIsReceiveModalOpen(false)}
        title={i18n.language === 'th' ? 'รับสินค้าใหม่' : 'New Goods Receipt'}
        size="lg"
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label={i18n.language === 'th' ? 'ใบสั่งซื้อ' : 'Purchase Order'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกใบสั่งซื้อ' : 'Select PO' },
                { value: 'PO-2024-0002', label: 'PO-2024-0002 - Global Parts International' },
                { value: 'PO-2024-0004', label: 'PO-2024-0004 - บริษัท วัตถุดิบไทย จำกัด' },
              ]}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'วันที่รับ' : 'Receipt Date'}
              type="date"
              defaultValue={new Date().toISOString().split('T')[0]}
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
              required
            />
            <Input
              label={i18n.language === 'th' ? 'เลขที่ใบส่งของ' : 'Delivery Note'}
              placeholder="DN-XXXX-XXXX"
            />
            <Input
              label={i18n.language === 'th' ? 'ทะเบียนรถ' : 'Vehicle No.'}
              placeholder={i18n.language === 'th' ? 'เช่น กท-1234' : 'e.g. AB-1234'}
            />
          </div>

          <Textarea
            label={i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
            rows={3}
          />

          {/* Items placeholder */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <h3 className="font-medium mb-4">
              {i18n.language === 'th' ? 'รายการสินค้า' : 'Line Items'}
            </h3>
            <div className="text-center py-8 text-gray-500">
              <Box className="w-8 h-8 mx-auto mb-2" />
              <p>{i18n.language === 'th' ? 'เลือกใบสั่งซื้อเพื่อดูรายการสินค้า' : 'Select PO to see items'}</p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setIsReceiveModalOpen(false)}>
              {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
            </Button>
            <Button type="submit">
              <Package className="w-4 h-4 mr-2" />
              {i18n.language === 'th' ? 'บันทึกการรับ' : 'Record Receipt'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default GoodsReceiptPage;
