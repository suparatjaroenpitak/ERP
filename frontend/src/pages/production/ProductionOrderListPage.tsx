import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Factory,
  Clock,
  CheckCircle,
  Play,
  Pause,
  AlertTriangle,
  Eye,
  Edit,
  Trash2,
  FileText,
  Package,
  Calendar,
} from 'lucide-react';
import { Button, DataTable, Modal, Input, Select, Textarea } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable';

interface ProductionOrder {
  id: string;
  orderNo: string;
  productCode: string;
  productName: string;
  bomNo: string;
  plannedQty: number;
  completedQty: number;
  unit: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart: string | null;
  actualEnd: string | null;
  workCenter: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'draft' | 'planned' | 'in-progress' | 'completed' | 'cancelled';
  progress: number;
  createdBy: string;
}

// Mock data
const mockProductionOrders: ProductionOrder[] = [
  {
    id: '1',
    orderNo: 'PO-2024-0045',
    productCode: 'ITM-002',
    productName: 'สินค้าสำเร็จรูป X',
    bomNo: 'BOM-001',
    plannedQty: 500,
    completedQty: 375,
    unit: 'pcs',
    plannedStart: '2024-01-15',
    plannedEnd: '2024-01-20',
    actualStart: '2024-01-15',
    actualEnd: null,
    workCenter: 'สายการผลิต A',
    priority: 'high',
    status: 'in-progress',
    progress: 75,
    createdBy: 'Admin',
  },
  {
    id: '2',
    orderNo: 'PO-2024-0044',
    productCode: 'ITM-005',
    productName: 'สินค้าสำเร็จรูป Y',
    bomNo: 'BOM-002',
    plannedQty: 200,
    completedQty: 200,
    unit: 'pcs',
    plannedStart: '2024-01-12',
    plannedEnd: '2024-01-14',
    actualStart: '2024-01-12',
    actualEnd: '2024-01-14',
    workCenter: 'สายการผลิต B',
    priority: 'medium',
    status: 'completed',
    progress: 100,
    createdBy: 'Production01',
  },
  {
    id: '3',
    orderNo: 'PO-2024-0043',
    productCode: 'ITM-008',
    productName: 'สินค้าสำเร็จรูป Z',
    bomNo: 'BOM-003',
    plannedQty: 1000,
    completedQty: 300,
    unit: 'pcs',
    plannedStart: '2024-01-16',
    plannedEnd: '2024-01-25',
    actualStart: '2024-01-16',
    actualEnd: null,
    workCenter: 'สายการผลิต A',
    priority: 'medium',
    status: 'in-progress',
    progress: 30,
    createdBy: 'Admin',
  },
  {
    id: '4',
    orderNo: 'PO-2024-0042',
    productCode: 'ITM-002',
    productName: 'สินค้าสำเร็จรูป X',
    bomNo: 'BOM-001',
    plannedQty: 150,
    completedQty: 0,
    unit: 'pcs',
    plannedStart: '2024-01-22',
    plannedEnd: '2024-01-24',
    actualStart: null,
    actualEnd: null,
    workCenter: 'สายการผลิต C',
    priority: 'low',
    status: 'planned',
    progress: 0,
    createdBy: 'Production01',
  },
  {
    id: '5',
    orderNo: 'PO-2024-0041',
    productCode: 'ITM-010',
    productName: 'สินค้าสำเร็จรูป W',
    bomNo: 'BOM-005',
    plannedQty: 300,
    completedQty: 0,
    unit: 'pcs',
    plannedStart: '2024-01-20',
    plannedEnd: '2024-01-23',
    actualStart: null,
    actualEnd: null,
    workCenter: 'สายการผลิต B',
    priority: 'urgent',
    status: 'planned',
    progress: 0,
    createdBy: 'Admin',
  },
];

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  draft: { label: 'แบบร่าง', color: 'bg-secondary-100 text-secondary-800 dark:bg-secondary-700 dark:text-secondary-300', icon: FileText },
  planned: { label: 'วางแผนแล้ว', color: 'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400', icon: Calendar },
  'in-progress': { label: 'กำลังผลิต', color: 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400', icon: Play },
  completed: { label: 'เสร็จสิ้น', color: 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400', icon: CheckCircle },
  cancelled: { label: 'ยกเลิก', color: 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-400', icon: Pause },
};

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: 'ต่ำ', color: 'text-secondary-600' },
  medium: { label: 'ปานกลาง', color: 'text-primary-600' },
  high: { label: 'สูง', color: 'text-warning-600' },
  urgent: { label: 'ด่วนมาก', color: 'text-danger-600' },
};

const ProductionOrderListPage = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ProductionOrder | null>(null);

  const inProgressOrders = mockProductionOrders.filter((o) => o.status === 'in-progress');
  const plannedOrders = mockProductionOrders.filter((o) => o.status === 'planned');
  const completedOrders = mockProductionOrders.filter((o) => o.status === 'completed');

  const columns: Column<ProductionOrder>[] = [
    {
      key: 'orderNo',
      header: 'เลขที่ใบสั่งผลิต',
      sortable: true,
      render: (value, row) => (
        <div>
          <span className="font-medium text-primary-600 dark:text-primary-400">{value as string}</span>
          <p className="text-xs text-secondary-500 mt-0.5">BOM: {row.bomNo}</p>
        </div>
      ),
    },
    {
      key: 'productName',
      header: 'สินค้า',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center">
            <Package className="w-5 h-5 text-secondary-400" />
          </div>
          <div>
            <p className="font-medium text-secondary-900 dark:text-white">{value as string}</p>
            <p className="text-xs text-secondary-500">{row.productCode}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'plannedQty',
      header: 'จำนวน',
      align: 'right',
      render: (value, row) => (
        <div className="text-right">
          <span className="font-medium text-secondary-900 dark:text-white">
            {row.completedQty.toLocaleString()} / {(value as number).toLocaleString()}
          </span>
          <span className="text-secondary-500 ml-1">{row.unit}</span>
        </div>
      ),
    },
    {
      key: 'progress',
      header: 'ความคืบหน้า',
      width: '150px',
      render: (value) => (
        <div className="w-full">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-secondary-900 dark:text-white">
              {value as number}%
            </span>
          </div>
          <div className="h-2 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                (value as number) === 100
                  ? 'bg-success-500'
                  : (value as number) > 50
                  ? 'bg-primary-500'
                  : 'bg-warning-500'
              }`}
              style={{ width: `${value}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'workCenter',
      header: 'สายการผลิต',
      render: (value) => (
        <span className="text-secondary-600 dark:text-secondary-400">{value as string}</span>
      ),
    },
    {
      key: 'plannedEnd',
      header: 'กำหนดเสร็จ',
      sortable: true,
      render: (value, row) => {
        const isOverdue = new Date(value as string) < new Date() && !['completed', 'cancelled'].includes(row.status);
        return (
          <span className={isOverdue ? 'text-danger-600 dark:text-danger-400 font-medium' : 'text-secondary-600 dark:text-secondary-400'}>
            {new Date(value as string).toLocaleDateString('th-TH', {
              month: 'short',
              day: 'numeric',
            })}
            {isOverdue && ' (เลยกำหนด)'}
          </span>
        );
      },
    },
    {
      key: 'priority',
      header: 'ความสำคัญ',
      align: 'center',
      render: (value) => {
        const config = priorityConfig[value as string];
        return (
          <span className={`text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'สถานะ',
      align: 'center',
      render: (value) => {
        const config = statusConfig[value as string];
        const Icon = config.icon;
        return (
          <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${config.color}`}>
            <Icon className="w-3 h-3" />
            {config.label}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      width: '100px',
      align: 'center',
      render: (_, row) => (
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedOrder(row);
              setIsModalOpen(true);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
          >
            <Eye className="w-4 h-4 text-secondary-500" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/production/orders/${row.id}/edit`);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
            disabled={['completed', 'cancelled'].includes(row.status)}
          >
            <Edit className="w-4 h-4 text-secondary-500" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            ใบสั่งผลิต
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            จัดการใบสั่งผลิตและติดตามความคืบหน้า
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => navigate('/production/orders/new')}>
          สร้างใบสั่งผลิต
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">กำลังผลิต</p>
              <p className="text-2xl font-bold text-warning-600 dark:text-warning-400 mt-1">
                {inProgressOrders.length}
              </p>
            </div>
            <div className="p-3 bg-warning-100 dark:bg-warning-900/20 rounded-lg">
              <Play className="w-6 h-6 text-warning-600 dark:text-warning-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">รอดำเนินการ</p>
              <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">
                {plannedOrders.length}
              </p>
            </div>
            <div className="p-3 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
              <Clock className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">เสร็จสิ้น</p>
              <p className="text-2xl font-bold text-success-600 dark:text-success-400 mt-1">
                {completedOrders.length}
              </p>
            </div>
            <div className="p-3 bg-success-100 dark:bg-success-900/20 rounded-lg">
              <CheckCircle className="w-6 h-6 text-success-600 dark:text-success-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">ชิ้นที่ผลิตวันนี้</p>
              <p className="text-2xl font-bold text-accent-600 dark:text-accent-400 mt-1">
                156
              </p>
            </div>
            <div className="p-3 bg-accent-100 dark:bg-accent-900/20 rounded-lg">
              <Factory className="w-6 h-6 text-accent-600 dark:text-accent-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="card p-0">
        <div className="p-5">
          <DataTable
            columns={columns}
            data={mockProductionOrders}
            searchable
            searchPlaceholder="ค้นหาใบสั่งผลิต..."
            pagination
            pageSize={10}
            onRowClick={(row) => {
              setSelectedOrder(row);
              setIsModalOpen(true);
            }}
            exportable
            onExport={() => console.log('Export')}
          />
        </div>
      </div>

      {/* Detail Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`รายละเอียดใบสั่งผลิต ${selectedOrder?.orderNo}`}
        size="lg"
        footer={
          selectedOrder && !['completed', 'cancelled'].includes(selectedOrder.status) && (
            <>
              {selectedOrder.status === 'planned' && (
                <Button variant="success" leftIcon={<Play className="w-4 h-4" />}>
                  เริ่มผลิต
                </Button>
              )}
              {selectedOrder.status === 'in-progress' && (
                <>
                  <Button variant="outline" leftIcon={<Pause className="w-4 h-4" />}>
                    หยุดชั่วคราว
                  </Button>
                  <Button variant="success" leftIcon={<CheckCircle className="w-4 h-4" />}>
                    เสร็จสิ้น
                  </Button>
                </>
              )}
            </>
          )
        }
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Order Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-secondary-500">เลขที่ใบสั่งผลิต</p>
                <p className="font-medium text-secondary-900 dark:text-white">{selectedOrder.orderNo}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">BOM</p>
                <p className="font-medium text-secondary-900 dark:text-white">{selectedOrder.bomNo}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">สินค้า</p>
                <p className="font-medium text-secondary-900 dark:text-white">{selectedOrder.productName}</p>
                <p className="text-xs text-secondary-500">{selectedOrder.productCode}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">สายการผลิต</p>
                <p className="font-medium text-secondary-900 dark:text-white">{selectedOrder.workCenter}</p>
              </div>
            </div>

            {/* Progress */}
            <div className="p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">ความคืบหน้า</span>
                <span className="text-sm font-bold text-secondary-900 dark:text-white">{selectedOrder.progress}%</span>
              </div>
              <div className="h-3 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    selectedOrder.progress === 100
                      ? 'bg-success-500'
                      : selectedOrder.progress > 50
                      ? 'bg-primary-500'
                      : 'bg-warning-500'
                  }`}
                  style={{ width: `${selectedOrder.progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-2 text-sm">
                <span className="text-secondary-500">ผลิตแล้ว {selectedOrder.completedQty.toLocaleString()} {selectedOrder.unit}</span>
                <span className="text-secondary-500">เป้าหมาย {selectedOrder.plannedQty.toLocaleString()} {selectedOrder.unit}</span>
              </div>
            </div>

            {/* Timeline */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 border border-secondary-200 dark:border-secondary-700 rounded-lg">
                <p className="text-xs text-secondary-500 mb-1">วันที่วางแผน</p>
                <p className="font-medium text-secondary-900 dark:text-white">
                  {new Date(selectedOrder.plannedStart).toLocaleDateString('th-TH')} - {new Date(selectedOrder.plannedEnd).toLocaleDateString('th-TH')}
                </p>
              </div>
              <div className="p-3 border border-secondary-200 dark:border-secondary-700 rounded-lg">
                <p className="text-xs text-secondary-500 mb-1">วันที่ดำเนินการจริง</p>
                <p className="font-medium text-secondary-900 dark:text-white">
                  {selectedOrder.actualStart
                    ? new Date(selectedOrder.actualStart).toLocaleDateString('th-TH')
                    : '-'}
                  {' - '}
                  {selectedOrder.actualEnd
                    ? new Date(selectedOrder.actualEnd).toLocaleDateString('th-TH')
                    : 'กำลังดำเนินการ'}
                </p>
              </div>
            </div>

            {/* Status & Priority */}
            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm text-secondary-500 mb-1">สถานะ</p>
                <span className={`inline-flex items-center gap-1 px-3 py-1 text-sm rounded-full ${statusConfig[selectedOrder.status].color}`}>
                  {React.createElement(statusConfig[selectedOrder.status].icon, { className: 'w-4 h-4' })}
                  {statusConfig[selectedOrder.status].label}
                </span>
              </div>
              <div>
                <p className="text-sm text-secondary-500 mb-1">ความสำคัญ</p>
                <span className={`text-sm font-medium ${priorityConfig[selectedOrder.priority].color}`}>
                  {priorityConfig[selectedOrder.priority].label}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ProductionOrderListPage;
