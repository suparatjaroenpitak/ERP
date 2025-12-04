import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  FileText,
  Send,
  Printer,
  Copy,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Check,
  X,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { Button, DataTable, Modal } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable';

interface SalesOrder {
  id: string;
  orderNo: string;
  quotationNo: string | null;
  customerId: string;
  customerName: string;
  orderDate: string;
  deliveryDate: string;
  totalAmount: number;
  vat: number;
  netAmount: number;
  status: 'draft' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  createdBy: string;
}

// Mock data
const mockSalesOrders: SalesOrder[] = [
  {
    id: '1',
    orderNo: 'SO-2024-0125',
    quotationNo: 'QT-2024-0089',
    customerId: '1',
    customerName: 'บริษัท ABC จำกัด',
    orderDate: '2024-01-15',
    deliveryDate: '2024-01-20',
    totalAmount: 45000,
    vat: 3150,
    netAmount: 48150,
    status: 'confirmed',
    paymentStatus: 'unpaid',
    createdBy: 'Admin',
  },
  {
    id: '2',
    orderNo: 'SO-2024-0124',
    quotationNo: 'QT-2024-0088',
    customerId: '2',
    customerName: 'ห้างหุ้นส่วน XYZ',
    orderDate: '2024-01-15',
    deliveryDate: '2024-01-18',
    totalAmount: 28500,
    vat: 1995,
    netAmount: 30495,
    status: 'shipped',
    paymentStatus: 'partial',
    createdBy: 'Admin',
  },
  {
    id: '3',
    orderNo: 'SO-2024-0123',
    quotationNo: null,
    customerId: '3',
    customerName: 'บริษัท DEF จำกัด',
    orderDate: '2024-01-14',
    deliveryDate: '2024-01-19',
    totalAmount: 67200,
    vat: 4704,
    netAmount: 71904,
    status: 'delivered',
    paymentStatus: 'paid',
    createdBy: 'Sales01',
  },
  {
    id: '4',
    orderNo: 'SO-2024-0122',
    quotationNo: 'QT-2024-0085',
    customerId: '4',
    customerName: 'นายสมชาย ใจดี',
    orderDate: '2024-01-14',
    deliveryDate: '2024-01-16',
    totalAmount: 12800,
    vat: 896,
    netAmount: 13696,
    status: 'delivered',
    paymentStatus: 'paid',
    createdBy: 'Sales02',
  },
  {
    id: '5',
    orderNo: 'SO-2024-0121',
    quotationNo: 'QT-2024-0082',
    customerId: '5',
    customerName: 'บริษัท GHI จำกัด (มหาชน)',
    orderDate: '2024-01-13',
    deliveryDate: '2024-01-25',
    totalAmount: 89600,
    vat: 6272,
    netAmount: 95872,
    status: 'processing',
    paymentStatus: 'unpaid',
    createdBy: 'Admin',
  },
  {
    id: '6',
    orderNo: 'SO-2024-0120',
    quotationNo: null,
    customerId: '1',
    customerName: 'บริษัท ABC จำกัด',
    orderDate: '2024-01-12',
    deliveryDate: '2024-01-15',
    totalAmount: 35000,
    vat: 2450,
    netAmount: 37450,
    status: 'cancelled',
    paymentStatus: 'unpaid',
    createdBy: 'Sales01',
  },
];

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  draft: { label: 'แบบร่าง', color: 'bg-secondary-100 text-secondary-800 dark:bg-secondary-700 dark:text-secondary-300', icon: FileText },
  confirmed: { label: 'ยืนยันแล้ว', color: 'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400', icon: Check },
  processing: { label: 'กำลังดำเนินการ', color: 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400', icon: Clock },
  shipped: { label: 'จัดส่งแล้ว', color: 'bg-accent-100 text-accent-800 dark:bg-accent-900/20 dark:text-accent-400', icon: Send },
  delivered: { label: 'ส่งถึงแล้ว', color: 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400', icon: Check },
  cancelled: { label: 'ยกเลิก', color: 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-400', icon: X },
};

const paymentStatusConfig: Record<string, { label: string; color: string }> = {
  unpaid: { label: 'ยังไม่ชำระ', color: 'text-danger-600 dark:text-danger-400' },
  partial: { label: 'ชำระบางส่วน', color: 'text-warning-600 dark:text-warning-400' },
  paid: { label: 'ชำระแล้ว', color: 'text-success-600 dark:text-success-400' },
};

const SalesOrderListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedOrder, setSelectedOrder] = useState<SalesOrder | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const columns: Column<SalesOrder>[] = [
    {
      key: 'orderNo',
      header: 'เลขที่ใบสั่งขาย',
      sortable: true,
      render: (value, row) => (
        <div>
          <Link
            to={`/sales/orders/${row.id}`}
            className="font-medium text-primary-600 dark:text-primary-400 hover:underline"
          >
            {value as string}
          </Link>
          {row.quotationNo && (
            <p className="text-xs text-secondary-500 mt-0.5">
              อ้างอิง: {row.quotationNo}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'customerName',
      header: 'ลูกค้า',
      sortable: true,
      render: (value) => (
        <span className="text-secondary-900 dark:text-white">{value as string}</span>
      ),
    },
    {
      key: 'orderDate',
      header: 'วันที่สั่ง',
      sortable: true,
      render: (value) => (
        <span className="text-secondary-600 dark:text-secondary-400">
          {new Date(value as string).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </span>
      ),
    },
    {
      key: 'deliveryDate',
      header: 'กำหนดส่ง',
      sortable: true,
      render: (value, row) => {
        const isOverdue = new Date(value as string) < new Date() && !['delivered', 'cancelled'].includes(row.status);
        return (
          <span className={isOverdue ? 'text-danger-600 dark:text-danger-400 font-medium' : 'text-secondary-600 dark:text-secondary-400'}>
            {new Date(value as string).toLocaleDateString('th-TH', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
            {isOverdue && ' (เลยกำหนด)'}
          </span>
        );
      },
    },
    {
      key: 'netAmount',
      header: 'ยอดรวม',
      align: 'right',
      sortable: true,
      render: (value) => (
        <span className="font-medium text-secondary-900 dark:text-white">
          ฿{(value as number).toLocaleString()}
        </span>
      ),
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
      key: 'paymentStatus',
      header: 'การชำระเงิน',
      align: 'center',
      render: (value) => {
        const config = paymentStatusConfig[value as string];
        return (
          <span className={`text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      width: '120px',
      align: 'center',
      render: (_, row) => (
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/sales/orders/${row.id}`);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
            title="ดูรายละเอียด"
          >
            <Eye className="w-4 h-4 text-secondary-500" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/sales/orders/${row.id}/edit`);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
            title="แก้ไข"
            disabled={['delivered', 'cancelled'].includes(row.status)}
          >
            <Edit className="w-4 h-4 text-secondary-500" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Print
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
            title="พิมพ์"
          >
            <Printer className="w-4 h-4 text-secondary-500" />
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
            ใบสั่งขาย
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            จัดการใบสั่งขายทั้งหมด
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" leftIcon={<Copy className="w-4 h-4" />}>
            จากใบเสนอราคา
          </Button>
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => navigate('/sales/orders/new')}>
            สร้างใบสั่งขาย
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">ทั้งหมด</p>
          <p className="text-2xl font-bold text-secondary-900 dark:text-white mt-1">
            {mockSalesOrders.length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">รอดำเนินการ</p>
          <p className="text-2xl font-bold text-warning-600 dark:text-warning-400 mt-1">
            {mockSalesOrders.filter((o) => ['draft', 'confirmed', 'processing'].includes(o.status)).length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">จัดส่งแล้ว</p>
          <p className="text-2xl font-bold text-accent-600 dark:text-accent-400 mt-1">
            {mockSalesOrders.filter((o) => o.status === 'shipped').length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">เสร็จสิ้น</p>
          <p className="text-2xl font-bold text-success-600 dark:text-success-400 mt-1">
            {mockSalesOrders.filter((o) => o.status === 'delivered').length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">ยอดรวม</p>
          <p className="text-xl font-bold text-primary-600 dark:text-primary-400 mt-1">
            ฿{mockSalesOrders
              .filter((o) => o.status !== 'cancelled')
              .reduce((sum, o) => sum + o.netAmount, 0)
              .toLocaleString()}
          </p>
        </div>
      </div>

      {/* Data Table */}
      <div className="card p-0">
        <div className="p-5">
          <DataTable
            columns={columns}
            data={mockSalesOrders}
            searchable
            searchPlaceholder="ค้นหาใบสั่งขาย..."
            pagination
            pageSize={10}
            onRowClick={(row) => navigate(`/sales/orders/${row.id}`)}
            exportable
            onExport={() => console.log('Export')}
          />
        </div>
      </div>
    </div>
  );
};

export default SalesOrderListPage;
