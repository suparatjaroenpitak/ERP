import { useState } from 'react';
import {
  Plus,
  Warehouse,
  MapPin,
  Edit,
  Eye,
  Trash2,
  Package,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { Button, DataTable, Modal, Input, Select, Textarea } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable';

interface WarehouseData {
  id: string;
  code: string;
  name: string;
  type: 'main' | 'branch' | 'transit';
  address: string;
  phone: string;
  manager: string;
  itemCount: number;
  totalValue: number;
  status: 'active' | 'inactive';
}

// Mock data
const mockWarehouses: WarehouseData[] = [
  {
    id: '1',
    code: 'WH-001',
    name: 'คลังสินค้าหลัก',
    type: 'main',
    address: '123 นิคมอุตสาหกรรม ถนนพระราม 2 สมุทรสาคร 74000',
    phone: '02-123-4567',
    manager: 'สมชาย ใจดี',
    itemCount: 450,
    totalValue: 2500000,
    status: 'active',
  },
  {
    id: '2',
    code: 'WH-002',
    name: 'คลังวัตถุดิบ',
    type: 'main',
    address: '123 นิคมอุตสาหกรรม ถนนพระราม 2 สมุทรสาคร 74000',
    phone: '02-123-4568',
    manager: 'สมหญิง รักงาน',
    itemCount: 180,
    totalValue: 890000,
    status: 'active',
  },
  {
    id: '3',
    code: 'WH-003',
    name: 'คลังสาขา กรุงเทพฯ',
    type: 'branch',
    address: '456 ถนนสุขุมวิท กรุงเทพฯ 10110',
    phone: '02-234-5678',
    manager: 'สมศักดิ์ มีสุข',
    itemCount: 120,
    totalValue: 650000,
    status: 'active',
  },
  {
    id: '4',
    code: 'WH-004',
    name: 'คลังสาขา เชียงใหม่',
    type: 'branch',
    address: '789 ถนนห้วยแก้ว เชียงใหม่ 50200',
    phone: '053-123-456',
    manager: 'สมศรี ขยัน',
    itemCount: 85,
    totalValue: 420000,
    status: 'active',
  },
  {
    id: '5',
    code: 'WH-005',
    name: 'คลังพักสินค้า',
    type: 'transit',
    address: '999 ท่าเรือแหลมฉบัง ชลบุรี 20230',
    phone: '038-456-789',
    manager: 'สมพงษ์ จัดการ',
    itemCount: 35,
    totalValue: 180000,
    status: 'active',
  },
  {
    id: '6',
    code: 'WH-006',
    name: 'คลังเก่า (ปิด)',
    type: 'branch',
    address: '111 ถนนพหลโยธิน กรุงเทพฯ 10400',
    phone: '02-345-6789',
    manager: '-',
    itemCount: 0,
    totalValue: 0,
    status: 'inactive',
  },
];

const warehouseTypes = [
  { value: 'main', label: 'คลังหลัก' },
  { value: 'branch', label: 'คลังสาขา' },
  { value: 'transit', label: 'คลังพักสินค้า' },
];

const typeLabels: Record<string, string> = {
  main: 'คลังหลัก',
  branch: 'คลังสาขา',
  transit: 'คลังพักสินค้า',
};

const typeColors: Record<string, string> = {
  main: 'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400',
  branch: 'bg-accent-100 text-accent-800 dark:bg-accent-900/20 dark:text-accent-400',
  transit: 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400',
};

const WarehouseListPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseData | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);

  const activeWarehouses = mockWarehouses.filter(w => w.status === 'active');
  const totalItems = mockWarehouses.reduce((sum, w) => sum + w.itemCount, 0);
  const totalValue = mockWarehouses.reduce((sum, w) => sum + w.totalValue, 0);

  const columns: Column<WarehouseData>[] = [
    {
      key: 'code',
      header: 'รหัสคลัง',
      sortable: true,
      render: (value) => (
        <span className="font-medium text-primary-600 dark:text-primary-400">{value as string}</span>
      ),
    },
    {
      key: 'name',
      header: 'ชื่อคลัง',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center">
            <Warehouse className="w-5 h-5 text-secondary-500" />
          </div>
          <div>
            <p className="font-medium text-secondary-900 dark:text-white">{value as string}</p>
            <span className={`text-xs px-1.5 py-0.5 rounded ${typeColors[row.type]}`}>
              {typeLabels[row.type]}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'address',
      header: 'ที่อยู่',
      render: (value, row) => (
        <div className="max-w-xs">
          <div className="flex items-start gap-1 text-sm text-secondary-600 dark:text-secondary-400">
            <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{value as string}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'manager',
      header: 'ผู้ดูแล',
      render: (value) => (
        <span className="text-secondary-600 dark:text-secondary-400">{value as string}</span>
      ),
    },
    {
      key: 'itemCount',
      header: 'รายการสินค้า',
      align: 'right',
      sortable: true,
      render: (value) => (
        <div className="flex items-center justify-end gap-1">
          <Package className="w-4 h-4 text-secondary-400" />
          <span className="font-medium">{(value as number).toLocaleString()}</span>
        </div>
      ),
    },
    {
      key: 'totalValue',
      header: 'มูลค่าสินค้า',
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
      render: (value) => (
        <div className="flex items-center justify-center gap-1">
          {value === 'active' ? (
            <>
              <CheckCircle className="w-4 h-4 text-success-500" />
              <span className="text-sm text-success-600 dark:text-success-400">ใช้งาน</span>
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4 text-secondary-400" />
              <span className="text-sm text-secondary-500">ปิด</span>
            </>
          )}
        </div>
      ),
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
              setSelectedWarehouse(row);
              setIsViewMode(true);
              setIsModalOpen(true);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
          >
            <Eye className="w-4 h-4 text-secondary-500" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedWarehouse(row);
              setIsViewMode(false);
              setIsModalOpen(true);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
          >
            <Edit className="w-4 h-4 text-secondary-500" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Handle delete
            }}
            className="p-1.5 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded"
          >
            <Trash2 className="w-4 h-4 text-danger-500" />
          </button>
        </div>
      ),
    },
  ];

  const handleCreateNew = () => {
    setSelectedWarehouse(null);
    setIsViewMode(false);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            คลังสินค้า
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            จัดการคลังสินค้าทั้งหมด
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={handleCreateNew}>
          เพิ่มคลังใหม่
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">คลังทั้งหมด</p>
              <p className="text-2xl font-bold text-secondary-900 dark:text-white mt-1">
                {mockWarehouses.length}
              </p>
            </div>
            <div className="p-3 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
              <Warehouse className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">คลังที่ใช้งาน</p>
              <p className="text-2xl font-bold text-success-600 dark:text-success-400 mt-1">
                {activeWarehouses.length}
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
              <p className="text-sm text-secondary-600 dark:text-secondary-400">รายการสินค้ารวม</p>
              <p className="text-2xl font-bold text-accent-600 dark:text-accent-400 mt-1">
                {totalItems.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-accent-100 dark:bg-accent-900/20 rounded-lg">
              <Package className="w-6 h-6 text-accent-600 dark:text-accent-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">มูลค่ารวม</p>
              <p className="text-xl font-bold text-warning-600 dark:text-warning-400 mt-1">
                ฿{totalValue.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-warning-100 dark:bg-warning-900/20 rounded-lg">
              <span className="text-xl font-bold text-warning-600 dark:text-warning-400">฿</span>
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="card p-0">
        <div className="p-5">
          <DataTable
            columns={columns}
            data={mockWarehouses}
            searchable
            searchPlaceholder="ค้นหาคลังสินค้า..."
            pagination
            pageSize={10}
            onRowClick={(row) => {
              setSelectedWarehouse(row);
              setIsViewMode(true);
              setIsModalOpen(true);
            }}
          />
        </div>
      </div>

      {/* Warehouse Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isViewMode ? 'รายละเอียดคลังสินค้า' : selectedWarehouse ? 'แก้ไขคลังสินค้า' : 'เพิ่มคลังใหม่'}
        size="lg"
        footer={
          !isViewMode && (
            <>
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button>บันทึก</Button>
            </>
          )
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="รหัสคลัง"
              defaultValue={selectedWarehouse?.code}
              disabled={isViewMode || !!selectedWarehouse}
              placeholder="จะสร้างอัตโนมัติ"
            />
            <Select
              label="ประเภทคลัง"
              options={warehouseTypes}
              defaultValue={selectedWarehouse?.type || 'main'}
              disabled={isViewMode}
            />
          </div>
          <Input
            label="ชื่อคลัง"
            defaultValue={selectedWarehouse?.name}
            disabled={isViewMode}
            required
          />
          <Textarea
            label="ที่อยู่"
            defaultValue={selectedWarehouse?.address}
            disabled={isViewMode}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="เบอร์โทรศัพท์"
              defaultValue={selectedWarehouse?.phone}
              disabled={isViewMode}
            />
            <Input
              label="ผู้ดูแลคลัง"
              defaultValue={selectedWarehouse?.manager}
              disabled={isViewMode}
            />
          </div>
          <Select
            label="สถานะ"
            options={[
              { value: 'active', label: 'ใช้งาน' },
              { value: 'inactive', label: 'ปิดใช้งาน' },
            ]}
            defaultValue={selectedWarehouse?.status || 'active'}
            disabled={isViewMode}
          />
          {isViewMode && selectedWarehouse && (
            <div className="pt-4 border-t border-secondary-200 dark:border-secondary-700">
              <h4 className="font-medium text-secondary-900 dark:text-white mb-3">ข้อมูลสรุป</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary-50 dark:bg-secondary-800/50 p-3 rounded-lg">
                  <p className="text-sm text-secondary-500">รายการสินค้า</p>
                  <p className="text-xl font-bold text-secondary-900 dark:text-white">
                    {selectedWarehouse.itemCount.toLocaleString()} รายการ
                  </p>
                </div>
                <div className="bg-secondary-50 dark:bg-secondary-800/50 p-3 rounded-lg">
                  <p className="text-sm text-secondary-500">มูลค่าสินค้า</p>
                  <p className="text-xl font-bold text-secondary-900 dark:text-white">
                    ฿{selectedWarehouse.totalValue.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default WarehouseListPage;
