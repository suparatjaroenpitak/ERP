import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ClipboardCheck,
  Plus,
  Search,
  Filter,
  Download,
  MoreVertical,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  Camera,
  BarChart3,
  Beaker,
  Ruler,
  ThermometerSun,
} from 'lucide-react';
import { Button, Input, Select, Card, Modal, DataTable, Textarea } from '../../components/ui';
import { formatDate } from '../../lib/utils';

interface QCInspection {
  id: string;
  inspectionNumber: string;
  type: 'incoming' | 'in-process' | 'final' | 'random';
  referenceType: 'GR' | 'PO' | 'WO';
  referenceNumber: string;
  itemCode: string;
  itemName: string;
  batchNo: string;
  quantity: number;
  unit: string;
  inspectionDate: string;
  inspector: string;
  status: 'pending' | 'in-progress' | 'passed' | 'failed' | 'on-hold';
  standardId: string;
  standardName: string;
  parameters: QCParameter[];
  defectsFound: number;
  acceptableDefects: number;
  notes?: string;
  images?: string[];
}

interface QCParameter {
  id: string;
  name: string;
  specification: string;
  actualValue: string;
  unit: string;
  minValue?: number;
  maxValue?: number;
  result: 'passed' | 'failed' | 'pending';
}

const mockInspections: QCInspection[] = [
  {
    id: '1',
    inspectionNumber: 'QC-2024-0001',
    type: 'incoming',
    referenceType: 'GR',
    referenceNumber: 'GR-2024-0001',
    itemCode: 'RM-001',
    itemName: 'เหล็กแผ่น 3mm',
    batchNo: 'B2024-001',
    quantity: 100,
    unit: 'แผ่น',
    inspectionDate: '2024-01-25',
    inspector: 'วิภา จันทร์ดี',
    status: 'passed',
    standardId: 'STD-001',
    standardName: 'มาตรฐานเหล็กแผ่น ISO',
    parameters: [
      { id: '1-1', name: 'ความหนา', specification: '3.0 ± 0.1 mm', actualValue: '3.02', unit: 'mm', minValue: 2.9, maxValue: 3.1, result: 'passed' },
      { id: '1-2', name: 'ความกว้าง', specification: '1000 ± 2 mm', actualValue: '1000.5', unit: 'mm', minValue: 998, maxValue: 1002, result: 'passed' },
      { id: '1-3', name: 'ความแข็ง', specification: 'HRC 20-25', actualValue: '22', unit: 'HRC', minValue: 20, maxValue: 25, result: 'passed' },
    ],
    defectsFound: 0,
    acceptableDefects: 2,
  },
  {
    id: '2',
    inspectionNumber: 'QC-2024-0002',
    type: 'in-process',
    referenceType: 'WO',
    referenceNumber: 'WO-2024-0015',
    itemCode: 'WIP-001',
    itemName: 'ชิ้นส่วน A - Machined',
    batchNo: 'B2024-002',
    quantity: 50,
    unit: 'ชิ้น',
    inspectionDate: '2024-01-28',
    inspector: 'สมชาย ใจดี',
    status: 'in-progress',
    standardId: 'STD-002',
    standardName: 'มาตรฐานชิ้นงานกลึง',
    parameters: [
      { id: '2-1', name: 'เส้นผ่านศูนย์กลาง', specification: '50.00 ± 0.02 mm', actualValue: '50.01', unit: 'mm', minValue: 49.98, maxValue: 50.02, result: 'passed' },
      { id: '2-2', name: 'ความยาว', specification: '100.00 ± 0.05 mm', actualValue: '', unit: 'mm', minValue: 99.95, maxValue: 100.05, result: 'pending' },
      { id: '2-3', name: 'ความเรียบผิว', specification: 'Ra ≤ 1.6 μm', actualValue: '', unit: 'μm', maxValue: 1.6, result: 'pending' },
    ],
    defectsFound: 0,
    acceptableDefects: 1,
    notes: 'กำลังตรวจสอบขนาดและความเรียบผิว',
  },
  {
    id: '3',
    inspectionNumber: 'QC-2024-0003',
    type: 'final',
    referenceType: 'WO',
    referenceNumber: 'WO-2024-0010',
    itemCode: 'FG-001',
    itemName: 'ผลิตภัณฑ์สำเร็จรูป Model X',
    batchNo: 'B2024-003',
    quantity: 200,
    unit: 'ชุด',
    inspectionDate: '2024-01-26',
    inspector: 'สมหญิง รักงาน',
    status: 'failed',
    standardId: 'STD-003',
    standardName: 'มาตรฐานผลิตภัณฑ์ Model X',
    parameters: [
      { id: '3-1', name: 'น้ำหนัก', specification: '2.5 ± 0.1 kg', actualValue: '2.52', unit: 'kg', minValue: 2.4, maxValue: 2.6, result: 'passed' },
      { id: '3-2', name: 'ความสูง', specification: '150 ± 1 mm', actualValue: '152.5', unit: 'mm', minValue: 149, maxValue: 151, result: 'failed' },
      { id: '3-3', name: 'สี', specification: 'RAL 7035', actualValue: 'RAL 7035', unit: '', result: 'passed' },
    ],
    defectsFound: 15,
    acceptableDefects: 4,
    notes: 'พบปัญหาความสูงเกินสเปค 15 ชิ้น รอทบทวนจากฝ่ายผลิต',
  },
  {
    id: '4',
    inspectionNumber: 'QC-2024-0004',
    type: 'incoming',
    referenceType: 'GR',
    referenceNumber: 'GR-2024-0002',
    itemCode: 'PK-002',
    itemName: 'ถุงพลาสติก 100x150',
    batchNo: 'B2024-004',
    quantity: 500,
    unit: 'ม้วน',
    inspectionDate: '2024-01-28',
    inspector: 'วิภา จันทร์ดี',
    status: 'on-hold',
    standardId: 'STD-004',
    standardName: 'มาตรฐานบรรจุภัณฑ์พลาสติก',
    parameters: [
      { id: '4-1', name: 'ความหนา', specification: '0.05 ± 0.005 mm', actualValue: '0.048', unit: 'mm', minValue: 0.045, maxValue: 0.055, result: 'passed' },
      { id: '4-2', name: 'ความทนแรงดึง', specification: '≥ 25 MPa', actualValue: '22', unit: 'MPa', minValue: 25, result: 'failed' },
    ],
    defectsFound: 200,
    acceptableDefects: 25,
    notes: 'รอการตัดสินใจจากผู้จัดการฝ่ายจัดซื้อ',
  },
  {
    id: '5',
    inspectionNumber: 'QC-2024-0005',
    type: 'random',
    referenceType: 'WO',
    referenceNumber: 'WO-2024-0018',
    itemCode: 'WIP-002',
    itemName: 'ชิ้นส่วน B - Assembly',
    batchNo: 'B2024-005',
    quantity: 30,
    unit: 'ชิ้น',
    inspectionDate: '2024-01-29',
    inspector: 'สมชาย ใจดี',
    status: 'pending',
    standardId: 'STD-005',
    standardName: 'มาตรฐานการประกอบชิ้นส่วน',
    parameters: [],
    defectsFound: 0,
    acceptableDefects: 0,
  },
];

const typeConfig = {
  incoming: {
    label: 'รับเข้า',
    labelEn: 'Incoming',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  },
  'in-process': {
    label: 'ระหว่างผลิต',
    labelEn: 'In-Process',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  },
  final: {
    label: 'ตรวจสุดท้าย',
    labelEn: 'Final',
    color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
  },
  random: {
    label: 'สุ่มตรวจ',
    labelEn: 'Random',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  },
};

const statusConfig = {
  pending: {
    label: 'รอตรวจ',
    labelEn: 'Pending',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: Clock,
  },
  'in-progress': {
    label: 'กำลังตรวจ',
    labelEn: 'In Progress',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: ClipboardCheck,
  },
  passed: {
    label: 'ผ่าน',
    labelEn: 'Passed',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  failed: {
    label: 'ไม่ผ่าน',
    labelEn: 'Failed',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: XCircle,
  },
  'on-hold': {
    label: 'พักไว้',
    labelEn: 'On Hold',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: AlertTriangle,
  },
};

export const QCInspectionListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [inspections] = useState<QCInspection[]>(mockInspections);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedInspection, setSelectedInspection] = useState<QCInspection | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);

  const filteredInspections = inspections.filter((inspection) => {
    const matchesSearch =
      inspection.inspectionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inspection.status === statusFilter;
    const matchesType = typeFilter === 'all' || inspection.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleViewDetail = (inspection: QCInspection) => {
    setSelectedInspection(inspection);
    setIsDetailModalOpen(true);
    setShowActions(null);
  };

  const columns = [
    {
      key: 'inspectionNumber',
      header: i18n.language === 'th' ? 'เลขที่ตรวจ' : 'Inspection No.',
      sortable: true,
      render: (value: string, row: QCInspection) => (
        <div>
          <div className="font-medium text-primary-600 dark:text-primary-400">{value}</div>
          <div className="text-sm text-gray-500">
            {row.referenceType}: {row.referenceNumber}
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: i18n.language === 'th' ? 'ประเภท' : 'Type',
      render: (value: QCInspection['type']) => {
        const config = typeConfig[value];
        return (
          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            {i18n.language === 'th' ? config.label : config.labelEn}
          </span>
        );
      },
    },
    {
      key: 'itemName',
      header: i18n.language === 'th' ? 'รายการ' : 'Item',
      sortable: true,
      render: (value: string, row: QCInspection) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">{value}</div>
          <div className="text-sm text-gray-500">
            {row.itemCode} | Batch: {row.batchNo}
          </div>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: i18n.language === 'th' ? 'จำนวน' : 'Quantity',
      render: (value: number, row: QCInspection) => (
        <span>
          {value} {row.unit}
        </span>
      ),
    },
    {
      key: 'inspectionDate',
      header: i18n.language === 'th' ? 'วันที่ตรวจ' : 'Date',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    {
      key: 'inspector',
      header: i18n.language === 'th' ? 'ผู้ตรวจ' : 'Inspector',
      render: (value: string) => (
        <span className="text-gray-600 dark:text-gray-400">{value}</span>
      ),
    },
    {
      key: 'defectsFound',
      header: i18n.language === 'th' ? 'ข้อบกพร่อง' : 'Defects',
      render: (value: number, row: QCInspection) => (
        <div className="text-center">
          <span
            className={`font-medium ${
              value > row.acceptableDefects
                ? 'text-red-600 dark:text-red-400'
                : value > 0
                ? 'text-yellow-600 dark:text-yellow-400'
                : 'text-green-600 dark:text-green-400'
            }`}
          >
            {value}
          </span>
          <span className="text-gray-400">/{row.acceptableDefects}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: i18n.language === 'th' ? 'สถานะ' : 'Status',
      render: (value: QCInspection['status']) => {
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
      render: (_: unknown, row: QCInspection) => (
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
                {(row.status === 'pending' || row.status === 'in-progress') && (
                  <button
                    onClick={() => {
                      setSelectedInspection(row);
                      setShowActions(null);
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Edit className="w-4 h-4" />
                    {i18n.language === 'th' ? 'บันทึกผลตรวจ' : 'Record Results'}
                  </button>
                )}
                <button
                  onClick={() => console.log('Print:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <FileText className="w-4 h-4" />
                  {i18n.language === 'th' ? 'พิมพ์รายงาน' : 'Print Report'}
                </button>
                <button
                  onClick={() => console.log('Upload photo:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Camera className="w-4 h-4" />
                  {i18n.language === 'th' ? 'แนบรูปภาพ' : 'Attach Photos'}
                </button>
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Calculate summary stats
  const totalInspections = filteredInspections.length;
  const passedCount = filteredInspections.filter((i) => i.status === 'passed').length;
  const failedCount = filteredInspections.filter((i) => i.status === 'failed').length;
  const pendingCount = filteredInspections.filter((i) => i.status === 'pending' || i.status === 'in-progress').length;
  const passRate = totalInspections > 0 ? ((passedCount / (passedCount + failedCount)) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.language === 'th' ? 'การตรวจสอบคุณภาพ' : 'Quality Inspections'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {i18n.language === 'th'
              ? 'บันทึกและติดตามผลการตรวจสอบคุณภาพ'
              : 'Record and track quality inspection results'}
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {i18n.language === 'th' ? 'สร้างใบตรวจ' : 'New Inspection'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <ClipboardCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'การตรวจทั้งหมด' : 'Total'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {totalInspections}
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
                {i18n.language === 'th' ? 'ผ่าน' : 'Passed'}
              </p>
              <p className="text-xl font-bold text-green-600 dark:text-green-400">
                {passedCount}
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
                {i18n.language === 'th' ? 'ไม่ผ่าน' : 'Failed'}
              </p>
              <p className="text-xl font-bold text-red-600 dark:text-red-400">
                {failedCount}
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
                {i18n.language === 'th' ? 'รอดำเนินการ' : 'Pending'}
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
              <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'อัตราผ่าน' : 'Pass Rate'}
              </p>
              <p className="text-xl font-bold text-purple-600 dark:text-purple-400">
                {passRate}%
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
              placeholder={i18n.language === 'th' ? 'ค้นหา...' : 'Search...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={[
              { value: 'all', label: i18n.language === 'th' ? 'ทุกประเภท' : 'All Types' },
              { value: 'incoming', label: i18n.language === 'th' ? 'รับเข้า' : 'Incoming' },
              { value: 'in-process', label: i18n.language === 'th' ? 'ระหว่างผลิต' : 'In-Process' },
              { value: 'final', label: i18n.language === 'th' ? 'ตรวจสุดท้าย' : 'Final' },
              { value: 'random', label: i18n.language === 'th' ? 'สุ่มตรวจ' : 'Random' },
            ]}
            className="w-full sm:w-40"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: i18n.language === 'th' ? 'ทุกสถานะ' : 'All Status' },
              { value: 'pending', label: i18n.language === 'th' ? 'รอตรวจ' : 'Pending' },
              { value: 'in-progress', label: i18n.language === 'th' ? 'กำลังตรวจ' : 'In Progress' },
              { value: 'passed', label: i18n.language === 'th' ? 'ผ่าน' : 'Passed' },
              { value: 'failed', label: i18n.language === 'th' ? 'ไม่ผ่าน' : 'Failed' },
              { value: 'on-hold', label: i18n.language === 'th' ? 'พักไว้' : 'On Hold' },
            ]}
            className="w-full sm:w-40"
          />
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            {i18n.language === 'th' ? 'ตัวกรอง' : 'Filters'}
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
          data={filteredInspections}
          columns={columns}
          pageSize={10}
          onRowClick={handleViewDetail}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`${i18n.language === 'th' ? 'การตรวจสอบ' : 'Inspection'}: ${selectedInspection?.inspectionNumber}`}
        size="xl"
      >
        {selectedInspection && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${typeConfig[selectedInspection.type].color}`}>
                  {i18n.language === 'th' ? typeConfig[selectedInspection.type].label : typeConfig[selectedInspection.type].labelEn}
                </span>
                {(() => {
                  const config = statusConfig[selectedInspection.status];
                  const Icon = config.icon;
                  return (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-medium ${config.color}`}>
                      <Icon className="w-4 h-4" />
                      {i18n.language === 'th' ? config.label : config.labelEn}
                    </span>
                  );
                })()}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'รายการ' : 'Item'}
                </label>
                <p className="font-medium">{selectedInspection.itemName}</p>
                <p className="text-sm text-gray-500">{selectedInspection.itemCode}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'เลข Batch' : 'Batch No.'}
                </label>
                <p className="font-medium">{selectedInspection.batchNo}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'จำนวน' : 'Quantity'}
                </label>
                <p className="font-medium">{selectedInspection.quantity} {selectedInspection.unit}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'อ้างอิง' : 'Reference'}
                </label>
                <p className="font-medium text-primary-600 dark:text-primary-400">
                  {selectedInspection.referenceType}: {selectedInspection.referenceNumber}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'มาตรฐาน' : 'Standard'}
                </label>
                <p className="font-medium">{selectedInspection.standardName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันที่ตรวจ' : 'Inspection Date'}
                </label>
                <p className="font-medium">{formatDate(selectedInspection.inspectionDate)}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ผู้ตรวจ' : 'Inspector'}
                </label>
                <p className="font-medium">{selectedInspection.inspector}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ข้อบกพร่อง' : 'Defects'}
                </label>
                <p className="font-medium">
                  <span
                    className={
                      selectedInspection.defectsFound > selectedInspection.acceptableDefects
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-green-600 dark:text-green-400'
                    }
                  >
                    {selectedInspection.defectsFound}
                  </span>
                  <span className="text-gray-400"> / {selectedInspection.acceptableDefects} (AQL)</span>
                </p>
              </div>
            </div>

            {/* Parameters Table */}
            {selectedInspection.parameters.length > 0 && (
              <div>
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <Ruler className="w-4 h-4" />
                  {i18n.language === 'th' ? 'พารามิเตอร์การตรวจ' : 'Inspection Parameters'}
                </h4>
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'พารามิเตอร์' : 'Parameter'}
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'สเปค' : 'Specification'}
                        </th>
                        <th className="px-4 py-2 text-center text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'ค่าที่วัดได้' : 'Actual Value'}
                        </th>
                        <th className="px-4 py-2 text-center text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'ผลลัพธ์' : 'Result'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {selectedInspection.parameters.map((param) => (
                        <tr key={param.id}>
                          <td className="px-4 py-2 text-sm font-medium">{param.name}</td>
                          <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                            {param.specification}
                          </td>
                          <td className="px-4 py-2 text-center text-sm">
                            {param.actualValue || '-'} {param.unit}
                          </td>
                          <td className="px-4 py-2 text-center">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                param.result === 'passed'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                  : param.result === 'failed'
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                              }`}
                            >
                              {param.result === 'passed'
                                ? i18n.language === 'th' ? 'ผ่าน' : 'Pass'
                                : param.result === 'failed'
                                ? i18n.language === 'th' ? 'ไม่ผ่าน' : 'Fail'
                                : i18n.language === 'th' ? 'รอ' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedInspection.notes && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 p-4 rounded-lg">
                <label className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
                  {i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
                </label>
                <p className="mt-1 text-yellow-800 dark:text-yellow-300">{selectedInspection.notes}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                {i18n.language === 'th' ? 'ปิด' : 'Close'}
              </Button>
              <Button variant="outline">
                <FileText className="w-4 h-4 mr-2" />
                {i18n.language === 'th' ? 'พิมพ์รายงาน' : 'Print Report'}
              </Button>
              {(selectedInspection.status === 'pending' || selectedInspection.status === 'in-progress') && (
                <Button>
                  <Edit className="w-4 h-4 mr-2" />
                  {i18n.language === 'th' ? 'บันทึกผล' : 'Record Results'}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={i18n.language === 'th' ? 'สร้างใบตรวจสอบใหม่' : 'Create New Inspection'}
        size="lg"
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label={i18n.language === 'th' ? 'ประเภทการตรวจ' : 'Inspection Type'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกประเภท' : 'Select Type' },
                { value: 'incoming', label: i18n.language === 'th' ? 'รับเข้า (Incoming)' : 'Incoming' },
                { value: 'in-process', label: i18n.language === 'th' ? 'ระหว่างผลิต (In-Process)' : 'In-Process' },
                { value: 'final', label: i18n.language === 'th' ? 'ตรวจสุดท้าย (Final)' : 'Final' },
                { value: 'random', label: i18n.language === 'th' ? 'สุ่มตรวจ (Random)' : 'Random' },
              ]}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'อ้างอิง' : 'Reference'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกเอกสารอ้างอิง' : 'Select Reference' },
                { value: 'GR-2024-0003', label: 'GR-2024-0003 - Global Parts International' },
                { value: 'WO-2024-0020', label: 'WO-2024-0020 - Production Order' },
              ]}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'มาตรฐาน' : 'Standard'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกมาตรฐาน' : 'Select Standard' },
                { value: 'STD-001', label: 'มาตรฐานเหล็กแผ่น ISO' },
                { value: 'STD-002', label: 'มาตรฐานชิ้นงานกลึง' },
                { value: 'STD-003', label: 'มาตรฐานผลิตภัณฑ์ Model X' },
              ]}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'วันที่ตรวจ' : 'Inspection Date'}
              type="date"
              defaultValue={new Date().toISOString().split('T')[0]}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'ผู้ตรวจ' : 'Inspector'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกผู้ตรวจ' : 'Select Inspector' },
                { value: 'วิภา จันทร์ดี', label: 'วิภา จันทร์ดี' },
                { value: 'สมชาย ใจดี', label: 'สมชาย ใจดี' },
                { value: 'สมหญิง รักงาน', label: 'สมหญิง รักงาน' },
              ]}
              required
            />
          </div>

          <Textarea
            label={i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
            rows={3}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
            </Button>
            <Button type="submit">
              <ClipboardCheck className="w-4 h-4 mr-2" />
              {i18n.language === 'th' ? 'สร้างใบตรวจ' : 'Create Inspection'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default QCInspectionListPage;
