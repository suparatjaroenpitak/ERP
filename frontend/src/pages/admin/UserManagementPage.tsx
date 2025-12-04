import { useState } from 'react';
import {
  Plus,
  User,
  Mail,
  Phone,
  Shield,
  Edit,
  Trash2,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Key,
  UserPlus,
  Lock,
  Unlock,
} from 'lucide-react';
import { Button, DataTable, Modal, Input, Select } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable';

interface UserData {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  lastLogin: string | null;
  status: 'active' | 'inactive' | 'locked';
  createdAt: string;
}

// Mock data
const mockUsers: UserData[] = [
  {
    id: '1',
    employeeCode: 'EMP-001',
    fullName: 'สมชาย ใจดี',
    email: 'somchai@company.com',
    phone: '081-234-5678',
    role: 'Admin',
    department: 'IT',
    lastLogin: '2024-01-15 10:30',
    status: 'active',
    createdAt: '2023-01-01',
  },
  {
    id: '2',
    employeeCode: 'EMP-002',
    fullName: 'สมหญิง รักงาน',
    email: 'somying@company.com',
    phone: '082-345-6789',
    role: 'Sales Manager',
    department: 'Sales',
    lastLogin: '2024-01-15 09:15',
    status: 'active',
    createdAt: '2023-02-15',
  },
  {
    id: '3',
    employeeCode: 'EMP-003',
    fullName: 'สมศักดิ์ ขยัน',
    email: 'somsak@company.com',
    phone: '083-456-7890',
    role: 'Production Staff',
    department: 'Production',
    lastLogin: '2024-01-14 16:45',
    status: 'active',
    createdAt: '2023-03-20',
  },
  {
    id: '4',
    employeeCode: 'EMP-004',
    fullName: 'สมศรี จัดการ',
    email: 'somsri@company.com',
    phone: '084-567-8901',
    role: 'Inventory Staff',
    department: 'Warehouse',
    lastLogin: '2024-01-13 14:20',
    status: 'active',
    createdAt: '2023-04-10',
  },
  {
    id: '5',
    employeeCode: 'EMP-005',
    fullName: 'สมพงษ์ มีสุข',
    email: 'sompong@company.com',
    phone: '085-678-9012',
    role: 'Accountant',
    department: 'Accounting',
    lastLogin: null,
    status: 'inactive',
    createdAt: '2023-05-01',
  },
  {
    id: '6',
    employeeCode: 'EMP-006',
    fullName: 'สมปอง ยินดี',
    email: 'sompong2@company.com',
    phone: '086-789-0123',
    role: 'Sales Staff',
    department: 'Sales',
    lastLogin: '2024-01-10 11:00',
    status: 'locked',
    createdAt: '2023-06-15',
  },
];

const roles = [
  { value: 'admin', label: 'Admin' },
  { value: 'sales-manager', label: 'Sales Manager' },
  { value: 'sales-staff', label: 'Sales Staff' },
  { value: 'production-manager', label: 'Production Manager' },
  { value: 'production-staff', label: 'Production Staff' },
  { value: 'inventory-manager', label: 'Inventory Manager' },
  { value: 'inventory-staff', label: 'Inventory Staff' },
  { value: 'accountant', label: 'Accountant' },
  { value: 'hr', label: 'HR' },
];

const departments = [
  { value: 'it', label: 'IT' },
  { value: 'sales', label: 'Sales' },
  { value: 'production', label: 'Production' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'accounting', label: 'Accounting' },
  { value: 'hr', label: 'HR' },
  { value: 'admin', label: 'Admin' },
];

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  active: { label: 'ใช้งาน', color: 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400', icon: CheckCircle },
  inactive: { label: 'ไม่ใช้งาน', color: 'bg-secondary-100 text-secondary-800 dark:bg-secondary-700 dark:text-secondary-400', icon: XCircle },
  locked: { label: 'ถูกล็อค', color: 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-400', icon: Lock },
};

const UserManagementPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);

  const activeUsers = mockUsers.filter((u) => u.status === 'active').length;
  const lockedUsers = mockUsers.filter((u) => u.status === 'locked').length;

  const columns: Column<UserData>[] = [
    {
      key: 'fullName',
      header: 'ผู้ใช้งาน',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center">
            <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
              {(value as string).split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </span>
          </div>
          <div>
            <p className="font-medium text-secondary-900 dark:text-white">{value as string}</p>
            <p className="text-xs text-secondary-500">{row.employeeCode}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'อีเมล',
      render: (value, row) => (
        <div className="text-sm">
          <div className="flex items-center gap-1 text-secondary-600 dark:text-secondary-400">
            <Mail className="w-3.5 h-3.5" />
            {value as string}
          </div>
          <div className="flex items-center gap-1 text-secondary-500 text-xs mt-0.5">
            <Phone className="w-3 h-3" />
            {row.phone}
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'บทบาท',
      render: (value, row) => (
        <div>
          <div className="flex items-center gap-1">
            <Shield className="w-4 h-4 text-primary-500" />
            <span className="font-medium text-secondary-900 dark:text-white">{value as string}</span>
          </div>
          <p className="text-xs text-secondary-500 mt-0.5">{row.department}</p>
        </div>
      ),
    },
    {
      key: 'lastLogin',
      header: 'เข้าสู่ระบบล่าสุด',
      render: (value) => (
        <span className="text-sm text-secondary-600 dark:text-secondary-400">
          {value ? (value as string) : 'ยังไม่เคยเข้าสู่ระบบ'}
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
      key: 'actions',
      header: '',
      width: '120px',
      align: 'center',
      render: (_, row) => (
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedUser(row);
              setIsViewMode(false);
              setIsModalOpen(true);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
            title="แก้ไข"
          >
            <Edit className="w-4 h-4 text-secondary-500" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedUser(row);
              setShowResetPasswordModal(true);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
            title="รีเซ็ตรหัสผ่าน"
          >
            <Key className="w-4 h-4 text-secondary-500" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Toggle lock
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
            title={row.status === 'locked' ? 'ปลดล็อค' : 'ล็อค'}
          >
            {row.status === 'locked' ? (
              <Unlock className="w-4 h-4 text-success-500" />
            ) : (
              <Lock className="w-4 h-4 text-warning-500" />
            )}
          </button>
        </div>
      ),
    },
  ];

  const handleCreateNew = () => {
    setSelectedUser(null);
    setIsViewMode(false);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            จัดการผู้ใช้งาน
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            จัดการบัญชีผู้ใช้งานทั้งหมดในระบบ
          </p>
        </div>
        <Button leftIcon={<UserPlus className="w-4 h-4" />} onClick={handleCreateNew}>
          เพิ่มผู้ใช้งาน
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">ผู้ใช้งานทั้งหมด</p>
              <p className="text-2xl font-bold text-secondary-900 dark:text-white mt-1">
                {mockUsers.length}
              </p>
            </div>
            <div className="p-3 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
              <User className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">ใช้งานอยู่</p>
              <p className="text-2xl font-bold text-success-600 dark:text-success-400 mt-1">
                {activeUsers}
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
              <p className="text-sm text-secondary-600 dark:text-secondary-400">ถูกล็อค</p>
              <p className="text-2xl font-bold text-danger-600 dark:text-danger-400 mt-1">
                {lockedUsers}
              </p>
            </div>
            <div className="p-3 bg-danger-100 dark:bg-danger-900/20 rounded-lg">
              <Lock className="w-6 h-6 text-danger-600 dark:text-danger-400" />
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">วงเงินผู้ใช้</p>
              <p className="text-2xl font-bold text-warning-600 dark:text-warning-400 mt-1">
                {mockUsers.length} / 20
              </p>
            </div>
            <div className="p-3 bg-warning-100 dark:bg-warning-900/20 rounded-lg">
              <Shield className="w-6 h-6 text-warning-600 dark:text-warning-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="card p-0">
        <div className="p-5">
          <DataTable
            columns={columns}
            data={mockUsers}
            searchable
            searchPlaceholder="ค้นหาผู้ใช้งาน..."
            pagination
            pageSize={10}
            onRowClick={(row) => {
              setSelectedUser(row);
              setIsViewMode(true);
              setIsModalOpen(true);
            }}
          />
        </div>
      </div>

      {/* User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isViewMode ? 'รายละเอียดผู้ใช้งาน' : selectedUser ? 'แก้ไขผู้ใช้งาน' : 'เพิ่มผู้ใช้งานใหม่'}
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
              label="รหัสพนักงาน"
              defaultValue={selectedUser?.employeeCode}
              disabled={isViewMode || !!selectedUser}
              placeholder="จะสร้างอัตโนมัติ"
            />
            <Input
              label="ชื่อ-นามสกุล"
              defaultValue={selectedUser?.fullName}
              disabled={isViewMode}
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="อีเมล"
              type="email"
              defaultValue={selectedUser?.email}
              disabled={isViewMode}
              required
            />
            <Input
              label="เบอร์โทรศัพท์"
              defaultValue={selectedUser?.phone}
              disabled={isViewMode}
            />
          </div>
          {!selectedUser && !isViewMode && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="รหัสผ่าน"
                type="password"
                required
              />
              <Input
                label="ยืนยันรหัสผ่าน"
                type="password"
                required
              />
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="บทบาท"
              options={roles}
              placeholder="เลือกบทบาท"
              disabled={isViewMode}
              required
            />
            <Select
              label="แผนก"
              options={departments}
              placeholder="เลือกแผนก"
              disabled={isViewMode}
            />
          </div>
          <Select
            label="สถานะ"
            options={[
              { value: 'active', label: 'ใช้งาน' },
              { value: 'inactive', label: 'ไม่ใช้งาน' },
              { value: 'locked', label: 'ล็อค' },
            ]}
            defaultValue={selectedUser?.status || 'active'}
            disabled={isViewMode}
          />
        </div>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={showResetPasswordModal}
        onClose={() => setShowResetPasswordModal(false)}
        title="รีเซ็ตรหัสผ่าน"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowResetPasswordModal(false)}>
              ยกเลิก
            </Button>
            <Button>ส่งลิงก์รีเซ็ต</Button>
          </>
        }
      >
        <div className="text-center">
          <div className="w-16 h-16 mx-auto bg-warning-100 dark:bg-warning-900/20 rounded-full flex items-center justify-center mb-4">
            <Key className="w-8 h-8 text-warning-600 dark:text-warning-400" />
          </div>
          <p className="text-secondary-600 dark:text-secondary-400">
            ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมล
          </p>
          <p className="font-medium text-secondary-900 dark:text-white mt-2">
            {selectedUser?.email}
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagementPage;
