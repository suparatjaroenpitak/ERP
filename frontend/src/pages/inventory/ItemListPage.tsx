import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Package,
  BarChart3,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Edit,
  Eye,
  Trash2,
  Image,
  Tag,
} from 'lucide-react';
import { Button, DataTable, Modal, Input, Select, Textarea } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable';

interface Item {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  stockQty: number;
  reorderPoint: number;
  status: 'active' | 'inactive';
  imageUrl: string | null;
}

// Mock data
const mockItems: Item[] = [
  {
    id: '1',
    code: 'ITM-001',
    name: 'วัตถุดิบ A',
    category: 'วัตถุดิบ',
    unit: 'kg',
    costPrice: 150,
    sellingPrice: 0,
    stockQty: 50,
    reorderPoint: 100,
    status: 'active',
    imageUrl: null,
  },
  {
    id: '2',
    code: 'ITM-002',
    name: 'สินค้าสำเร็จรูป X',
    category: 'สินค้าสำเร็จรูป',
    unit: 'pcs',
    costPrice: 350,
    sellingPrice: 500,
    stockQty: 250,
    reorderPoint: 50,
    status: 'active',
    imageUrl: null,
  },
  {
    id: '3',
    code: 'ITM-003',
    name: 'ชิ้นส่วน B',
    category: 'ชิ้นส่วน',
    unit: 'pcs',
    costPrice: 75,
    sellingPrice: 0,
    stockQty: 25,
    reorderPoint: 50,
    status: 'active',
    imageUrl: null,
  },
  {
    id: '4',
    code: 'ITM-004',
    name: 'บรรจุภัณฑ์ C',
    category: 'บรรจุภัณฑ์',
    unit: 'box',
    costPrice: 25,
    sellingPrice: 0,
    stockQty: 100,
    reorderPoint: 200,
    status: 'active',
    imageUrl: null,
  },
  {
    id: '5',
    code: 'ITM-005',
    name: 'สินค้าสำเร็จรูป Y',
    category: 'สินค้าสำเร็จรูป',
    unit: 'pcs',
    costPrice: 500,
    sellingPrice: 750,
    stockQty: 180,
    reorderPoint: 30,
    status: 'active',
    imageUrl: null,
  },
  {
    id: '6',
    code: 'ITM-006',
    name: 'น้ำมัน D',
    category: 'วัตถุดิบ',
    unit: 'liter',
    costPrice: 120,
    sellingPrice: 0,
    stockQty: 10,
    reorderPoint: 30,
    status: 'active',
    imageUrl: null,
  },
  {
    id: '7',
    code: 'ITM-007',
    name: 'สินค้าเก่า Z',
    category: 'สินค้าสำเร็จรูป',
    unit: 'pcs',
    costPrice: 200,
    sellingPrice: 350,
    stockQty: 5,
    reorderPoint: 10,
    status: 'inactive',
    imageUrl: null,
  },
];

const categories = [
  { value: 'raw-material', label: 'วัตถุดิบ' },
  { value: 'finished-goods', label: 'สินค้าสำเร็จรูป' },
  { value: 'parts', label: 'ชิ้นส่วน' },
  { value: 'packaging', label: 'บรรจุภัณฑ์' },
  { value: 'consumable', label: 'วัสดุสิ้นเปลือง' },
];

const units = [
  { value: 'pcs', label: 'ชิ้น (pcs)' },
  { value: 'kg', label: 'กิโลกรัม (kg)' },
  { value: 'g', label: 'กรัม (g)' },
  { value: 'liter', label: 'ลิตร (L)' },
  { value: 'ml', label: 'มิลลิลิตร (ml)' },
  { value: 'box', label: 'กล่อง (box)' },
  { value: 'pack', label: 'แพ็ค (pack)' },
  { value: 'm', label: 'เมตร (m)' },
];

const ItemListPage = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredItems = filterCategory === 'all'
    ? mockItems
    : mockItems.filter(item => item.category === categories.find(c => c.value === filterCategory)?.label);

  const lowStockItems = mockItems.filter(item => item.stockQty <= item.reorderPoint);
  const totalValue = mockItems.reduce((sum, item) => sum + (item.costPrice * item.stockQty), 0);

  const columns: Column<Item>[] = [
    {
      key: 'code',
      header: 'รหัสสินค้า',
      sortable: true,
      render: (value) => (
        <span className="font-medium text-primary-600 dark:text-primary-400">{value as string}</span>
      ),
    },
    {
      key: 'name',
      header: 'ชื่อสินค้า',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center">
            {row.imageUrl ? (
              <img src={row.imageUrl} alt={value as string} className="w-full h-full object-cover rounded-lg" />
            ) : (
              <Package className="w-5 h-5 text-secondary-400" />
            )}
          </div>
          <div>
            <p className="font-medium text-secondary-900 dark:text-white">{value as string}</p>
            <p className="text-xs text-secondary-500">{row.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'unit',
      header: 'หน่วย',
      align: 'center',
      render: (value) => (
        <span className="text-secondary-600 dark:text-secondary-400">{value as string}</span>
      ),
    },
    {
      key: 'costPrice',
      header: 'ต้นทุน',
      align: 'right',
      sortable: true,
      render: (value) => (
        <span className="text-secondary-600 dark:text-secondary-400">
          ฿{(value as number).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'sellingPrice',
      header: 'ราคาขาย',
      align: 'right',
      sortable: true,
      render: (value, row) => (
        <div className="text-right">
          {(value as number) > 0 ? (
            <>
              <span className="font-medium text-secondary-900 dark:text-white">
                ฿{(value as number).toLocaleString()}
              </span>
              <p className="text-xs text-success-600">
                +{(((value as number) - row.costPrice) / row.costPrice * 100).toFixed(0)}%
              </p>
            </>
          ) : (
            <span className="text-secondary-400">-</span>
          )}
        </div>
      ),
    },
    {
      key: 'stockQty',
      header: 'คงเหลือ',
      align: 'right',
      sortable: true,
      render: (value, row) => {
        const isLow = (value as number) <= row.reorderPoint;
        return (
          <div className="text-right">
            <span className={`font-medium ${isLow ? 'text-danger-600 dark:text-danger-400' : 'text-secondary-900 dark:text-white'}`}>
              {(value as number).toLocaleString()}
            </span>
            <span className="text-secondary-500 ml-1">{row.unit}</span>
            {isLow && (
              <div className="flex items-center justify-end gap-1 text-xs text-danger-600 dark:text-danger-400 mt-0.5">
                <AlertTriangle className="w-3 h-3" />
                ต่ำกว่าจุดสั่งซื้อ
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'สถานะ',
      align: 'center',
      render: (value) => (
        <span
          className={`px-2 py-1 text-xs rounded-full ${
            value === 'active'
              ? 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400'
              : 'bg-secondary-100 text-secondary-800 dark:bg-secondary-700 dark:text-secondary-400'
          }`}
        >
          {value === 'active' ? 'ใช้งาน' : 'ไม่ใช้งาน'}
        </span>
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
              setSelectedItem(row);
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
              setSelectedItem(row);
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
    setSelectedItem(null);
    setIsViewMode(false);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            รายการสินค้า
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            จัดการสินค้าและวัตถุดิบ
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={handleCreateNew}>
          เพิ่มสินค้าใหม่
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">สินค้าทั้งหมด</p>
              <p className="text-2xl font-bold text-secondary-900 dark:text-white mt-1">
                {mockItems.length}
              </p>
            </div>
            <div className="p-3 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
              <Package className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">สินค้าใกล้หมด</p>
              <p className="text-2xl font-bold text-danger-600 dark:text-danger-400 mt-1">
                {lowStockItems.length}
              </p>
            </div>
            <div className="p-3 bg-danger-100 dark:bg-danger-900/20 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-danger-600 dark:text-danger-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">มูลค่าสินค้าคงคลัง</p>
              <p className="text-2xl font-bold text-accent-600 dark:text-accent-400 mt-1">
                ฿{totalValue.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-accent-100 dark:bg-accent-900/20 rounded-lg">
              <BarChart3 className="w-6 h-6 text-accent-600 dark:text-accent-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">หมวดหมู่</p>
              <p className="text-2xl font-bold text-warning-600 dark:text-warning-400 mt-1">
                {categories.length}
              </p>
            </div>
            <div className="p-3 bg-warning-100 dark:bg-warning-900/20 rounded-lg">
              <Tag className="w-6 h-6 text-warning-600 dark:text-warning-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="card p-0">
        <div className="p-5">
          <DataTable
            columns={columns}
            data={filteredItems}
            searchable
            searchPlaceholder="ค้นหาสินค้า..."
            pagination
            pageSize={10}
            onRowClick={(row) => {
              setSelectedItem(row);
              setIsViewMode(true);
              setIsModalOpen(true);
            }}
            exportable
            onExport={() => console.log('Export')}
            actions={
              <Select
                options={[
                  { value: 'all', label: 'ทุกหมวดหมู่' },
                  ...categories,
                ]}
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              />
            }
          />
        </div>
      </div>

      {/* Item Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isViewMode ? 'รายละเอียดสินค้า' : selectedItem ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}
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
              label="รหัสสินค้า"
              defaultValue={selectedItem?.code}
              disabled={isViewMode || !!selectedItem}
              placeholder="จะสร้างอัตโนมัติ"
            />
            <Select
              label="หมวดหมู่"
              options={categories}
              placeholder="เลือกหมวดหมู่"
              disabled={isViewMode}
            />
          </div>
          <Input
            label="ชื่อสินค้า"
            defaultValue={selectedItem?.name}
            disabled={isViewMode}
            required
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select
              label="หน่วย"
              options={units}
              defaultValue={selectedItem?.unit || 'pcs'}
              disabled={isViewMode}
            />
            <Input
              label="ราคาต้นทุน (บาท)"
              type="number"
              defaultValue={selectedItem?.costPrice.toString()}
              disabled={isViewMode}
            />
            <Input
              label="ราคาขาย (บาท)"
              type="number"
              defaultValue={selectedItem?.sellingPrice.toString()}
              disabled={isViewMode}
              helperText="ใส่ 0 ถ้าไม่มีขาย"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="จุดสั่งซื้อ (Reorder Point)"
              type="number"
              defaultValue={selectedItem?.reorderPoint.toString()}
              disabled={isViewMode}
              helperText="ระบบจะแจ้งเตือนเมื่อสินค้าต่ำกว่าจุดนี้"
            />
            <Select
              label="สถานะ"
              options={[
                { value: 'active', label: 'ใช้งาน' },
                { value: 'inactive', label: 'ไม่ใช้งาน' },
              ]}
              defaultValue={selectedItem?.status || 'active'}
              disabled={isViewMode}
            />
          </div>
          {isViewMode && selectedItem && (
            <div className="pt-4 border-t border-secondary-200 dark:border-secondary-700">
              <h4 className="font-medium text-secondary-900 dark:text-white mb-3">ข้อมูลสต็อก</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary-50 dark:bg-secondary-800/50 p-3 rounded-lg">
                  <p className="text-sm text-secondary-500">จำนวนคงเหลือ</p>
                  <p className="text-xl font-bold text-secondary-900 dark:text-white">
                    {selectedItem.stockQty.toLocaleString()} {selectedItem.unit}
                  </p>
                </div>
                <div className="bg-secondary-50 dark:bg-secondary-800/50 p-3 rounded-lg">
                  <p className="text-sm text-secondary-500">มูลค่าคงเหลือ</p>
                  <p className="text-xl font-bold text-secondary-900 dark:text-white">
                    ฿{(selectedItem.stockQty * selectedItem.costPrice).toLocaleString()}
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

export default ItemListPage;
