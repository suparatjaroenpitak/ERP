import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Mail,
  Phone,
  Building2,
  MapPin,
  Edit,
  Trash2,
  Eye,
} from 'lucide-react';
import { Button, DataTable, Modal, Input, Select, Textarea } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable';

interface Customer {
  id: string;
  code: string;
  name: string;
  type: 'company' | 'individual';
  email: string;
  phone: string;
  address: string;
  taxId: string;
  creditLimit: number;
  balance: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

// Mock data
const mockCustomers: Customer[] = [
  {
    id: '1',
    code: 'C-0001',
    name: 'บริษัท ABC จำกัด',
    type: 'company',
    email: 'contact@abc.co.th',
    phone: '02-123-4567',
    address: '123 ถนนสุขุมวิท กรุงเทพฯ 10110',
    taxId: '0123456789012',
    creditLimit: 500000,
    balance: 125000,
    status: 'active',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    code: 'C-0002',
    name: 'ห้างหุ้นส่วน XYZ',
    type: 'company',
    email: 'info@xyz.co.th',
    phone: '02-234-5678',
    address: '456 ถนนพระราม 9 กรุงเทพฯ 10310',
    taxId: '0234567890123',
    creditLimit: 300000,
    balance: 45000,
    status: 'active',
    createdAt: '2024-01-10',
  },
  {
    id: '3',
    code: 'C-0003',
    name: 'บริษัท DEF จำกัด',
    type: 'company',
    email: 'sales@def.co.th',
    phone: '02-345-6789',
    address: '789 ถนนเพชรบุรี กรุงเทพฯ 10400',
    taxId: '0345678901234',
    creditLimit: 1000000,
    balance: 320000,
    status: 'active',
    createdAt: '2024-01-05',
  },
  {
    id: '4',
    code: 'C-0004',
    name: 'นายสมชาย ใจดี',
    type: 'individual',
    email: 'somchai@gmail.com',
    phone: '081-234-5678',
    address: '321 ถนนลาดพร้าว กรุงเทพฯ 10230',
    taxId: '1234567890123',
    creditLimit: 100000,
    balance: 12500,
    status: 'active',
    createdAt: '2024-01-01',
  },
  {
    id: '5',
    code: 'C-0005',
    name: 'บริษัท GHI จำกัด (มหาชน)',
    type: 'company',
    email: 'contact@ghi.co.th',
    phone: '02-456-7890',
    address: '159 ถนนวิภาวดี กรุงเทพฯ 10900',
    taxId: '0456789012345',
    creditLimit: 2000000,
    balance: 890000,
    status: 'inactive',
    createdAt: '2023-12-15',
  },
];

const CustomerListPage = () => {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);

  const columns: Column<Customer>[] = [
    {
      key: 'code',
      header: 'รหัสลูกค้า',
      sortable: true,
      render: (value) => (
        <span className="font-medium text-primary-600 dark:text-primary-400">{value as string}</span>
      ),
    },
    {
      key: 'name',
      header: 'ชื่อลูกค้า',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center">
            {row.type === 'company' ? (
              <Building2 className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            ) : (
              <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                {(value as string).charAt(0)}
              </span>
            )}
          </div>
          <div>
            <p className="font-medium text-secondary-900 dark:text-white">{value as string}</p>
            <p className="text-xs text-secondary-500">{row.taxId}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'เบอร์โทร',
      render: (value, row) => (
        <div className="text-sm">
          <div className="flex items-center gap-1 text-secondary-600 dark:text-secondary-400">
            <Phone className="w-3.5 h-3.5" />
            {value as string}
          </div>
          <div className="flex items-center gap-1 text-secondary-500 text-xs mt-0.5">
            <Mail className="w-3 h-3" />
            {row.email}
          </div>
        </div>
      ),
    },
    {
      key: 'creditLimit',
      header: 'วงเงินเครดิต',
      align: 'right',
      sortable: true,
      render: (value) => (
        <span className="font-medium">฿{(value as number).toLocaleString()}</span>
      ),
    },
    {
      key: 'balance',
      header: 'ยอดค้างชำระ',
      align: 'right',
      sortable: true,
      render: (value, row) => (
        <div className="text-right">
          <span className={`font-medium ${(value as number) > 0 ? 'text-danger-600' : 'text-success-600'}`}>
            ฿{(value as number).toLocaleString()}
          </span>
          {(value as number) > 0 && (
            <div className="w-full h-1 bg-secondary-200 dark:bg-secondary-700 rounded-full mt-1">
              <div
                className="h-full bg-danger-500 rounded-full"
                style={{ width: `${Math.min(((value as number) / row.creditLimit) * 100, 100)}%` }}
              />
            </div>
          )}
        </div>
      ),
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
              setSelectedCustomer(row);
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
              setSelectedCustomer(row);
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
    setSelectedCustomer(null);
    setIsViewMode(false);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            ลูกค้า
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            จัดการข้อมูลลูกค้าทั้งหมด
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={handleCreateNew}>
          เพิ่มลูกค้าใหม่
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">ลูกค้าทั้งหมด</p>
          <p className="text-2xl font-bold text-secondary-900 dark:text-white mt-1">
            {mockCustomers.length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">ลูกค้าที่ใช้งาน</p>
          <p className="text-2xl font-bold text-success-600 dark:text-success-400 mt-1">
            {mockCustomers.filter((c) => c.status === 'active').length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">ยอดค้างชำระรวม</p>
          <p className="text-2xl font-bold text-danger-600 dark:text-danger-400 mt-1">
            ฿{mockCustomers.reduce((sum, c) => sum + c.balance, 0).toLocaleString()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-secondary-600 dark:text-secondary-400">วงเงินเครดิตรวม</p>
          <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">
            ฿{mockCustomers.reduce((sum, c) => sum + c.creditLimit, 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Data Table */}
      <div className="card p-0">
        <div className="p-5">
          <DataTable
            columns={columns}
            data={mockCustomers}
            searchable
            searchPlaceholder="ค้นหาลูกค้า..."
            pagination
            pageSize={10}
            onRowClick={(row) => {
              setSelectedCustomer(row);
              setIsViewMode(true);
              setIsModalOpen(true);
            }}
            exportable
            onExport={() => console.log('Export')}
          />
        </div>
      </div>

      {/* Customer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isViewMode ? 'รายละเอียดลูกค้า' : selectedCustomer ? 'แก้ไขลูกค้า' : 'เพิ่มลูกค้าใหม่'}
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
              label="รหัสลูกค้า"
              defaultValue={selectedCustomer?.code}
              disabled={isViewMode || !!selectedCustomer}
              placeholder="จะสร้างอัตโนมัติ"
            />
            <Select
              label="ประเภทลูกค้า"
              options={[
                { value: 'company', label: 'นิติบุคคล' },
                { value: 'individual', label: 'บุคคลธรรมดา' },
              ]}
              defaultValue={selectedCustomer?.type || 'company'}
              disabled={isViewMode}
            />
          </div>
          <Input
            label="ชื่อลูกค้า"
            defaultValue={selectedCustomer?.name}
            disabled={isViewMode}
            required
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="เลขประจำตัวผู้เสียภาษี"
              defaultValue={selectedCustomer?.taxId}
              disabled={isViewMode}
            />
            <Input
              label="เบอร์โทรศัพท์"
              defaultValue={selectedCustomer?.phone}
              disabled={isViewMode}
            />
          </div>
          <Input
            label="อีเมล"
            type="email"
            defaultValue={selectedCustomer?.email}
            disabled={isViewMode}
          />
          <Textarea
            label="ที่อยู่"
            defaultValue={selectedCustomer?.address}
            disabled={isViewMode}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="วงเงินเครดิต (บาท)"
              type="number"
              defaultValue={selectedCustomer?.creditLimit.toString()}
              disabled={isViewMode}
            />
            <Select
              label="สถานะ"
              options={[
                { value: 'active', label: 'ใช้งาน' },
                { value: 'inactive', label: 'ไม่ใช้งาน' },
              ]}
              defaultValue={selectedCustomer?.status || 'active'}
              disabled={isViewMode}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CustomerListPage;
