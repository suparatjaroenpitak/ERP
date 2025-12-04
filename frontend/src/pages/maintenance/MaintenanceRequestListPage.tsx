import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Wrench,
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
  AlertOctagon,
  User,
  Calendar,
  Settings,
  MessageSquare,
} from 'lucide-react';
import { Button, Input, Select, Card, Modal, DataTable, Textarea } from '../../components/ui';
import { formatDate } from '../../lib/utils';

interface MaintenanceRequest {
  id: string;
  requestNumber: string;
  type: 'corrective' | 'preventive' | 'predictive' | 'emergency';
  equipmentId: string;
  equipmentName: string;
  equipmentCode: string;
  location: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'approved' | 'in-progress' | 'completed' | 'cancelled' | 'on-hold';
  requestDate: string;
  scheduledDate?: string;
  completedDate?: string;
  requestedBy: string;
  assignedTo?: string;
  description: string;
  rootCause?: string;
  resolution?: string;
  estimatedHours: number;
  actualHours?: number;
  partsUsed?: { name: string; quantity: number; cost: number }[];
  totalCost?: number;
}

const mockRequests: MaintenanceRequest[] = [
  {
    id: '1',
    requestNumber: 'MR-2024-0001',
    type: 'corrective',
    equipmentId: 'EQ-001',
    equipmentName: 'CNC Milling Machine #1',
    equipmentCode: 'CNC-M001',
    location: 'โรงงาน A - สาย 1',
    priority: 'high',
    status: 'in-progress',
    requestDate: '2024-01-25',
    scheduledDate: '2024-01-26',
    requestedBy: 'สมชาย ใจดี',
    assignedTo: 'ประยุทธ์ ช่างเก่ง',
    description: 'เครื่องมีเสียงดังผิดปกติขณะทำงาน และมีการสั่นสะเทือนมาก',
    estimatedHours: 4,
    actualHours: 2,
  },
  {
    id: '2',
    requestNumber: 'MR-2024-0002',
    type: 'preventive',
    equipmentId: 'EQ-002',
    equipmentName: 'Hydraulic Press 500T',
    equipmentCode: 'HP-500-001',
    location: 'โรงงาน A - สาย 2',
    priority: 'medium',
    status: 'completed',
    requestDate: '2024-01-20',
    scheduledDate: '2024-01-22',
    completedDate: '2024-01-22',
    requestedBy: 'ระบบ (PM Schedule)',
    assignedTo: 'สมศักดิ์ ซ่อมเก่ง',
    description: 'บำรุงรักษาตามแผน PM รอบ 3 เดือน - เปลี่ยนน้ำมันไฮดรอลิก ตรวจสอบซีล',
    rootCause: 'Scheduled PM',
    resolution: 'เปลี่ยนน้ำมันไฮดรอลิก 20 ลิตร, เปลี่ยนซีล 4 ชิ้น, ตรวจสอบแรงดันระบบ OK',
    estimatedHours: 6,
    actualHours: 5.5,
    partsUsed: [
      { name: 'น้ำมันไฮดรอลิก ISO 46', quantity: 20, cost: 3000 },
      { name: 'ซีลไฮดรอลิก', quantity: 4, cost: 800 },
    ],
    totalCost: 3800,
  },
  {
    id: '3',
    requestNumber: 'MR-2024-0003',
    type: 'emergency',
    equipmentId: 'EQ-003',
    equipmentName: 'Conveyor Belt System',
    equipmentCode: 'CONV-001',
    location: 'โรงงาน B - สายบรรจุ',
    priority: 'critical',
    status: 'pending',
    requestDate: '2024-01-28',
    requestedBy: 'หัวหน้าสายผลิต B',
    description: 'สายพานขาด หยุดสายการผลิตทั้งหมด ต้องการซ่อมด่วน!',
    estimatedHours: 3,
  },
  {
    id: '4',
    requestNumber: 'MR-2024-0004',
    type: 'predictive',
    equipmentId: 'EQ-004',
    equipmentName: 'Air Compressor 100HP',
    equipmentCode: 'COMP-001',
    location: 'อาคารสาธารณูปโภค',
    priority: 'medium',
    status: 'approved',
    requestDate: '2024-01-26',
    scheduledDate: '2024-02-01',
    requestedBy: 'ระบบ IoT Monitoring',
    assignedTo: 'ประยุทธ์ ช่างเก่ง',
    description: 'ตรวจพบค่า Vibration เกินเกณฑ์ 15% จากปกติ - แนะนำให้ตรวจสอบ Bearing',
    estimatedHours: 4,
  },
  {
    id: '5',
    requestNumber: 'MR-2024-0005',
    type: 'corrective',
    equipmentId: 'EQ-005',
    equipmentName: 'Lathe Machine L-200',
    equipmentCode: 'LATHE-001',
    location: 'โรงงาน A - สาย 3',
    priority: 'low',
    status: 'on-hold',
    requestDate: '2024-01-24',
    requestedBy: 'สมชาย ใจดี',
    description: 'ไฟแสดงสถานะ Error code E-05 แต่ยังทำงานได้',
    estimatedHours: 2,
  },
];

const typeConfig = {
  corrective: {
    label: 'ซ่อมแก้ไข',
    labelEn: 'Corrective',
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  },
  preventive: {
    label: 'บำรุงรักษาเชิงป้องกัน',
    labelEn: 'Preventive',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  },
  predictive: {
    label: 'บำรุงรักษาเชิงพยากรณ์',
    labelEn: 'Predictive',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  },
  emergency: {
    label: 'ฉุกเฉิน',
    labelEn: 'Emergency',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  },
};

const priorityConfig = {
  low: {
    label: 'ต่ำ',
    labelEn: 'Low',
    color: 'text-gray-500',
    bgColor: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  },
  medium: {
    label: 'ปานกลาง',
    labelEn: 'Medium',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  },
  high: {
    label: 'สูง',
    labelEn: 'High',
    color: 'text-orange-500',
    bgColor: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  },
  critical: {
    label: 'วิกฤต',
    labelEn: 'Critical',
    color: 'text-red-500',
    bgColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  },
};

const statusConfig = {
  pending: {
    label: 'รอดำเนินการ',
    labelEn: 'Pending',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: Clock,
  },
  approved: {
    label: 'อนุมัติแล้ว',
    labelEn: 'Approved',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: CheckCircle,
  },
  'in-progress': {
    label: 'กำลังดำเนินการ',
    labelEn: 'In Progress',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: Settings,
  },
  completed: {
    label: 'เสร็จสิ้น',
    labelEn: 'Completed',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  cancelled: {
    label: 'ยกเลิก',
    labelEn: 'Cancelled',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: XCircle,
  },
  'on-hold': {
    label: 'พักไว้',
    labelEn: 'On Hold',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    icon: AlertTriangle,
  },
};

export const MaintenanceRequestListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [requests] = useState<MaintenanceRequest[]>(mockRequests);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);

  const filteredRequests = requests.filter((request) => {
    const matchesSearch =
      request.requestNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleViewDetail = (request: MaintenanceRequest) => {
    setSelectedRequest(request);
    setIsDetailModalOpen(true);
    setShowActions(null);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const columns = [
    {
      key: 'requestNumber',
      header: i18n.language === 'th' ? 'เลขที่' : 'Request No.',
      sortable: true,
      render: (value: string, row: MaintenanceRequest) => (
        <div className="flex items-center gap-2">
          <div>
            <div className="font-medium text-primary-600 dark:text-primary-400">{value}</div>
            <span className={`text-xs px-1.5 py-0.5 rounded ${typeConfig[row.type].color}`}>
              {i18n.language === 'th' ? typeConfig[row.type].label : typeConfig[row.type].labelEn}
            </span>
          </div>
          {row.priority === 'critical' && (
            <AlertOctagon className="w-4 h-4 text-red-500 animate-pulse" />
          )}
        </div>
      ),
    },
    {
      key: 'equipmentName',
      header: i18n.language === 'th' ? 'เครื่องจักร' : 'Equipment',
      sortable: true,
      render: (value: string, row: MaintenanceRequest) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">{value}</div>
          <div className="text-sm text-gray-500">{row.equipmentCode} | {row.location}</div>
        </div>
      ),
    },
    {
      key: 'description',
      header: i18n.language === 'th' ? 'รายละเอียด' : 'Description',
      render: (value: string) => (
        <p className="text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs" title={value}>
          {value}
        </p>
      ),
    },
    {
      key: 'priority',
      header: i18n.language === 'th' ? 'ความสำคัญ' : 'Priority',
      render: (value: MaintenanceRequest['priority']) => {
        const config = priorityConfig[value];
        return (
          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor}`}>
            {i18n.language === 'th' ? config.label : config.labelEn}
          </span>
        );
      },
    },
    {
      key: 'requestDate',
      header: i18n.language === 'th' ? 'วันที่ขอ' : 'Request Date',
      sortable: true,
      render: (value: string, row: MaintenanceRequest) => (
        <div>
          <div>{formatDate(value)}</div>
          {row.scheduledDate && (
            <div className="text-sm text-gray-500">
              {i18n.language === 'th' ? 'นัดหมาย' : 'Scheduled'}: {formatDate(row.scheduledDate)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'assignedTo',
      header: i18n.language === 'th' ? 'ผู้รับผิดชอบ' : 'Assigned To',
      render: (value: string | undefined) => (
        <span className="text-gray-600 dark:text-gray-400">{value || '-'}</span>
      ),
    },
    {
      key: 'status',
      header: i18n.language === 'th' ? 'สถานะ' : 'Status',
      render: (value: MaintenanceRequest['status']) => {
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
      render: (_: unknown, row: MaintenanceRequest) => (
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
                    onClick={() => console.log('Approve:', row.id)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <CheckCircle className="w-4 h-4" />
                    {i18n.language === 'th' ? 'อนุมัติ' : 'Approve'}
                  </button>
                )}
                {row.status === 'approved' && (
                  <button
                    onClick={() => console.log('Start work:', row.id)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Wrench className="w-4 h-4" />
                    {i18n.language === 'th' ? 'เริ่มงาน' : 'Start Work'}
                  </button>
                )}
                {row.status === 'in-progress' && (
                  <button
                    onClick={() => console.log('Complete:', row.id)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <CheckCircle className="w-4 h-4" />
                    {i18n.language === 'th' ? 'เสร็จงาน' : 'Complete'}
                  </button>
                )}
                <button
                  onClick={() => console.log('Assign:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <User className="w-4 h-4" />
                  {i18n.language === 'th' ? 'มอบหมายงาน' : 'Assign'}
                </button>
                <button
                  onClick={() => console.log('Add comment:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <MessageSquare className="w-4 h-4" />
                  {i18n.language === 'th' ? 'เพิ่มความคิดเห็น' : 'Add Comment'}
                </button>
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Calculate summary stats
  const totalRequests = filteredRequests.length;
  const pendingRequests = filteredRequests.filter((r) => r.status === 'pending').length;
  const inProgressRequests = filteredRequests.filter((r) => r.status === 'in-progress').length;
  const criticalRequests = filteredRequests.filter((r) => r.priority === 'critical' && r.status !== 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.language === 'th' ? 'คำขอซ่อมบำรุง' : 'Maintenance Requests'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {i18n.language === 'th'
              ? 'จัดการคำขอซ่อมบำรุงและติดตามสถานะการดำเนินงาน'
              : 'Manage maintenance requests and track work progress'}
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {i18n.language === 'th' ? 'แจ้งซ่อม' : 'New Request'}
        </Button>
      </div>

      {/* Alert for Critical Issues */}
      {criticalRequests > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <AlertOctagon className="w-6 h-6 text-red-600 dark:text-red-400 animate-pulse" />
            <div>
              <h3 className="font-medium text-red-800 dark:text-red-300">
                {i18n.language === 'th' ? 'มีงานวิกฤต!' : 'Critical Issues!'}
              </h3>
              <p className="text-sm text-red-600 dark:text-red-400">
                {i18n.language === 'th'
                  ? `มี ${criticalRequests} งานวิกฤตที่รอดำเนินการ`
                  : `${criticalRequests} critical request(s) pending action`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Wrench className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'คำขอทั้งหมด' : 'Total Requests'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {totalRequests}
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
                {pendingRequests}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <Settings className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'กำลังดำเนินการ' : 'In Progress'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {inProgressRequests}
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
                {i18n.language === 'th' ? 'วิกฤต' : 'Critical'}
              </p>
              <p className="text-xl font-bold text-red-600 dark:text-red-400">
                {criticalRequests}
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: i18n.language === 'th' ? 'ทุกสถานะ' : 'All Status' },
              { value: 'pending', label: i18n.language === 'th' ? 'รอดำเนินการ' : 'Pending' },
              { value: 'approved', label: i18n.language === 'th' ? 'อนุมัติแล้ว' : 'Approved' },
              { value: 'in-progress', label: i18n.language === 'th' ? 'กำลังดำเนินการ' : 'In Progress' },
              { value: 'completed', label: i18n.language === 'th' ? 'เสร็จสิ้น' : 'Completed' },
              { value: 'on-hold', label: i18n.language === 'th' ? 'พักไว้' : 'On Hold' },
            ]}
            className="w-full sm:w-40"
          />
          <Select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            options={[
              { value: 'all', label: i18n.language === 'th' ? 'ทุกความสำคัญ' : 'All Priority' },
              { value: 'critical', label: i18n.language === 'th' ? 'วิกฤต' : 'Critical' },
              { value: 'high', label: i18n.language === 'th' ? 'สูง' : 'High' },
              { value: 'medium', label: i18n.language === 'th' ? 'ปานกลาง' : 'Medium' },
              { value: 'low', label: i18n.language === 'th' ? 'ต่ำ' : 'Low' },
            ]}
            className="w-full sm:w-40"
          />
          <Button variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            {i18n.language === 'th' ? 'ปฏิทิน PM' : 'PM Calendar'}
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
          data={filteredRequests}
          columns={columns}
          pageSize={10}
          onRowClick={handleViewDetail}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`${i18n.language === 'th' ? 'คำขอซ่อมบำรุง' : 'Maintenance Request'}: ${selectedRequest?.requestNumber}`}
        size="lg"
      >
        {selectedRequest && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`text-sm px-2.5 py-0.5 rounded-full ${typeConfig[selectedRequest.type].color}`}>
                  {i18n.language === 'th' ? typeConfig[selectedRequest.type].label : typeConfig[selectedRequest.type].labelEn}
                </span>
                <span className={`text-sm px-2.5 py-0.5 rounded-full ${priorityConfig[selectedRequest.priority].bgColor}`}>
                  {i18n.language === 'th' ? priorityConfig[selectedRequest.priority].label : priorityConfig[selectedRequest.priority].labelEn}
                </span>
              </div>
              {(() => {
                const config = statusConfig[selectedRequest.status];
                const Icon = config.icon;
                return (
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
                    <Icon className="w-4 h-4" />
                    {i18n.language === 'th' ? config.label : config.labelEn}
                  </span>
                );
              })()}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'เครื่องจักร' : 'Equipment'}
                </label>
                <p className="font-medium">{selectedRequest.equipmentName}</p>
                <p className="text-sm text-gray-500">{selectedRequest.equipmentCode}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ตำแหน่งที่ตั้ง' : 'Location'}
                </label>
                <p className="font-medium">{selectedRequest.location}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันที่ขอ' : 'Request Date'}
                </label>
                <p className="font-medium">{formatDate(selectedRequest.requestDate)}</p>
              </div>
              {selectedRequest.scheduledDate && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'วันที่นัดหมาย' : 'Scheduled Date'}
                  </label>
                  <p className="font-medium">{formatDate(selectedRequest.scheduledDate)}</p>
                </div>
              )}
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ผู้แจ้ง' : 'Requested By'}
                </label>
                <p className="font-medium">{selectedRequest.requestedBy}</p>
              </div>
              {selectedRequest.assignedTo && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'ผู้รับผิดชอบ' : 'Assigned To'}
                  </label>
                  <p className="font-medium">{selectedRequest.assignedTo}</p>
                </div>
              )}
            </div>

            <div>
              <label className="text-sm text-gray-500">
                {i18n.language === 'th' ? 'รายละเอียดปัญหา' : 'Description'}
              </label>
              <p className="mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                {selectedRequest.description}
              </p>
            </div>

            {selectedRequest.resolution && (
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'การแก้ไข' : 'Resolution'}
                </label>
                <p className="mt-1 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-800 dark:text-green-300">
                  {selectedRequest.resolution}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ชม.ประเมิน' : 'Est. Hours'}
                </p>
                <p className="text-xl font-bold">{selectedRequest.estimatedHours}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ชม.จริง' : 'Actual Hours'}
                </p>
                <p className="text-xl font-bold">{selectedRequest.actualHours || '-'}</p>
              </div>
              {selectedRequest.partsUsed && (
                <div className="text-center">
                  <p className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'อะไหล่' : 'Parts Used'}
                  </p>
                  <p className="text-xl font-bold">{selectedRequest.partsUsed.length} รายการ</p>
                </div>
              )}
              {selectedRequest.totalCost && (
                <div className="text-center">
                  <p className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'ค่าใช้จ่าย' : 'Total Cost'}
                  </p>
                  <p className="text-xl font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(selectedRequest.totalCost)}
                  </p>
                </div>
              )}
            </div>

            {selectedRequest.partsUsed && selectedRequest.partsUsed.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">
                  {i18n.language === 'th' ? 'อะไหล่ที่ใช้' : 'Parts Used'}
                </h4>
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'รายการ' : 'Item'}
                        </th>
                        <th className="px-4 py-2 text-center text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'จำนวน' : 'Qty'}
                        </th>
                        <th className="px-4 py-2 text-right text-sm font-medium text-gray-600 dark:text-gray-400">
                          {i18n.language === 'th' ? 'ราคา' : 'Cost'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {selectedRequest.partsUsed.map((part, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2 text-sm">{part.name}</td>
                          <td className="px-4 py-2 text-center text-sm">{part.quantity}</td>
                          <td className="px-4 py-2 text-right text-sm">{formatCurrency(part.cost)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                {i18n.language === 'th' ? 'ปิด' : 'Close'}
              </Button>
              {selectedRequest.status === 'in-progress' && (
                <Button>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {i18n.language === 'th' ? 'บันทึกผลการซ่อม' : 'Record Completion'}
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
        title={i18n.language === 'th' ? 'แจ้งซ่อมบำรุง' : 'New Maintenance Request'}
        size="lg"
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label={i18n.language === 'th' ? 'ประเภท' : 'Type'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกประเภท' : 'Select Type' },
                { value: 'corrective', label: i18n.language === 'th' ? 'ซ่อมแก้ไข' : 'Corrective' },
                { value: 'preventive', label: i18n.language === 'th' ? 'บำรุงรักษาเชิงป้องกัน' : 'Preventive' },
                { value: 'emergency', label: i18n.language === 'th' ? 'ฉุกเฉิน' : 'Emergency' },
              ]}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'ความสำคัญ' : 'Priority'}
              options={[
                { value: 'low', label: i18n.language === 'th' ? 'ต่ำ' : 'Low' },
                { value: 'medium', label: i18n.language === 'th' ? 'ปานกลาง' : 'Medium' },
                { value: 'high', label: i18n.language === 'th' ? 'สูง' : 'High' },
                { value: 'critical', label: i18n.language === 'th' ? 'วิกฤต' : 'Critical' },
              ]}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'เครื่องจักร' : 'Equipment'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกเครื่องจักร' : 'Select Equipment' },
                { value: 'EQ-001', label: 'CNC Milling Machine #1 (CNC-M001)' },
                { value: 'EQ-002', label: 'Hydraulic Press 500T (HP-500-001)' },
                { value: 'EQ-003', label: 'Conveyor Belt System (CONV-001)' },
              ]}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'วันที่นัดหมาย' : 'Scheduled Date'}
              type="date"
            />
          </div>

          <Textarea
            label={i18n.language === 'th' ? 'รายละเอียดปัญหา' : 'Description'}
            placeholder={i18n.language === 'th' ? 'อธิบายอาการหรือปัญหาที่พบ...' : 'Describe the issue...'}
            rows={4}
            required
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
            </Button>
            <Button type="submit">
              <Wrench className="w-4 h-4 mr-2" />
              {i18n.language === 'th' ? 'ส่งคำขอ' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MaintenanceRequestListPage;
