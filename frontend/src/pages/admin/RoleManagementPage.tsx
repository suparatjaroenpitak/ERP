import { useState } from 'react';
import {
  Plus,
  Shield,
  Users,
  Edit,
  Trash2,
  Eye,
  Check,
  X,
  Settings,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { Button, DataTable, Modal, Input, Textarea } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable';

interface Role {
  id: string;
  name: string;
  description: string;
  userCount: number;
  permissions: string[];
  isSystem: boolean;
  createdAt: string;
}

interface PermissionGroup {
  name: string;
  nameEn: string;
  permissions: {
    key: string;
    name: string;
    nameEn: string;
  }[];
}

// Mock data
const mockRoles: Role[] = [
  {
    id: '1',
    name: 'Admin',
    description: 'ผู้ดูแลระบบ มีสิทธิ์เข้าถึงทุกฟังก์ชัน',
    userCount: 2,
    permissions: ['*'],
    isSystem: true,
    createdAt: '2023-01-01',
  },
  {
    id: '2',
    name: 'Sales Manager',
    description: 'ผู้จัดการฝ่ายขาย ดูแลการขายและลูกค้า',
    userCount: 1,
    permissions: ['sales.*', 'customers.*', 'reports.sales'],
    isSystem: false,
    createdAt: '2023-01-15',
  },
  {
    id: '3',
    name: 'Sales Staff',
    description: 'พนักงานขาย สร้างและจัดการใบเสนอราคา/ใบสั่งขาย',
    userCount: 3,
    permissions: ['sales.quotation.*', 'sales.order.view', 'sales.order.create', 'customers.view'],
    isSystem: false,
    createdAt: '2023-02-01',
  },
  {
    id: '4',
    name: 'Production Manager',
    description: 'ผู้จัดการฝ่ายผลิต ดูแลการผลิตและ BOM',
    userCount: 1,
    permissions: ['production.*', 'inventory.view', 'reports.production'],
    isSystem: false,
    createdAt: '2023-02-15',
  },
  {
    id: '5',
    name: 'Production Staff',
    description: 'พนักงานฝ่ายผลิต บันทึกผลการผลิต',
    userCount: 5,
    permissions: ['production.order.view', 'production.order.update', 'inventory.view'],
    isSystem: false,
    createdAt: '2023-03-01',
  },
  {
    id: '6',
    name: 'Inventory Staff',
    description: 'พนักงานคลังสินค้า จัดการสต็อกและรับ-จ่ายสินค้า',
    userCount: 2,
    permissions: ['inventory.*', 'purchase.receive.*'],
    isSystem: false,
    createdAt: '2023-03-15',
  },
  {
    id: '7',
    name: 'Accountant',
    description: 'นักบัญชี ดูแลการเงินและบัญชี',
    userCount: 1,
    permissions: ['accounting.*', 'reports.*', 'sales.invoice.*'],
    isSystem: false,
    createdAt: '2023-04-01',
  },
];

const permissionGroups: PermissionGroup[] = [
  {
    name: 'การขาย',
    nameEn: 'Sales',
    permissions: [
      { key: 'sales.quotation.view', name: 'ดูใบเสนอราคา', nameEn: 'View Quotation' },
      { key: 'sales.quotation.create', name: 'สร้างใบเสนอราคา', nameEn: 'Create Quotation' },
      { key: 'sales.quotation.edit', name: 'แก้ไขใบเสนอราคา', nameEn: 'Edit Quotation' },
      { key: 'sales.quotation.delete', name: 'ลบใบเสนอราคา', nameEn: 'Delete Quotation' },
      { key: 'sales.quotation.approve', name: 'อนุมัติใบเสนอราคา', nameEn: 'Approve Quotation' },
      { key: 'sales.order.view', name: 'ดูใบสั่งขาย', nameEn: 'View Sales Order' },
      { key: 'sales.order.create', name: 'สร้างใบสั่งขาย', nameEn: 'Create Sales Order' },
      { key: 'sales.order.edit', name: 'แก้ไขใบสั่งขาย', nameEn: 'Edit Sales Order' },
      { key: 'sales.order.delete', name: 'ลบใบสั่งขาย', nameEn: 'Delete Sales Order' },
      { key: 'sales.invoice.view', name: 'ดูใบแจ้งหนี้', nameEn: 'View Invoice' },
      { key: 'sales.invoice.create', name: 'สร้างใบแจ้งหนี้', nameEn: 'Create Invoice' },
    ],
  },
  {
    name: 'คลังสินค้า',
    nameEn: 'Inventory',
    permissions: [
      { key: 'inventory.item.view', name: 'ดูสินค้า', nameEn: 'View Items' },
      { key: 'inventory.item.create', name: 'เพิ่มสินค้า', nameEn: 'Create Items' },
      { key: 'inventory.item.edit', name: 'แก้ไขสินค้า', nameEn: 'Edit Items' },
      { key: 'inventory.item.delete', name: 'ลบสินค้า', nameEn: 'Delete Items' },
      { key: 'inventory.stock.view', name: 'ดูสต็อก', nameEn: 'View Stock' },
      { key: 'inventory.stock.adjust', name: 'ปรับสต็อก', nameEn: 'Adjust Stock' },
      { key: 'inventory.transfer.view', name: 'ดูโอนย้ายสินค้า', nameEn: 'View Transfer' },
      { key: 'inventory.transfer.create', name: 'สร้างโอนย้ายสินค้า', nameEn: 'Create Transfer' },
    ],
  },
  {
    name: 'การผลิต',
    nameEn: 'Production',
    permissions: [
      { key: 'production.bom.view', name: 'ดู BOM', nameEn: 'View BOM' },
      { key: 'production.bom.create', name: 'สร้าง BOM', nameEn: 'Create BOM' },
      { key: 'production.bom.edit', name: 'แก้ไข BOM', nameEn: 'Edit BOM' },
      { key: 'production.order.view', name: 'ดูใบสั่งผลิต', nameEn: 'View Production Order' },
      { key: 'production.order.create', name: 'สร้างใบสั่งผลิต', nameEn: 'Create Production Order' },
      { key: 'production.order.update', name: 'อัพเดทใบสั่งผลิต', nameEn: 'Update Production Order' },
      { key: 'production.workcenter.view', name: 'ดูศูนย์งาน', nameEn: 'View Work Center' },
      { key: 'production.workcenter.manage', name: 'จัดการศูนย์งาน', nameEn: 'Manage Work Center' },
    ],
  },
  {
    name: 'จัดซื้อ',
    nameEn: 'Purchase',
    permissions: [
      { key: 'purchase.pr.view', name: 'ดูใบขอซื้อ', nameEn: 'View PR' },
      { key: 'purchase.pr.create', name: 'สร้างใบขอซื้อ', nameEn: 'Create PR' },
      { key: 'purchase.pr.approve', name: 'อนุมัติใบขอซื้อ', nameEn: 'Approve PR' },
      { key: 'purchase.po.view', name: 'ดูใบสั่งซื้อ', nameEn: 'View PO' },
      { key: 'purchase.po.create', name: 'สร้างใบสั่งซื้อ', nameEn: 'Create PO' },
      { key: 'purchase.receive.view', name: 'ดูการรับสินค้า', nameEn: 'View GR' },
      { key: 'purchase.receive.create', name: 'รับสินค้า', nameEn: 'Create GR' },
    ],
  },
  {
    name: 'บัญชี',
    nameEn: 'Accounting',
    permissions: [
      { key: 'accounting.journal.view', name: 'ดูสมุดรายวัน', nameEn: 'View Journal' },
      { key: 'accounting.journal.create', name: 'สร้างรายการบัญชี', nameEn: 'Create Journal' },
      { key: 'accounting.payment.view', name: 'ดูการชำระเงิน', nameEn: 'View Payment' },
      { key: 'accounting.payment.create', name: 'บันทึกการชำระเงิน', nameEn: 'Create Payment' },
      { key: 'accounting.report.view', name: 'ดูรายงานบัญชี', nameEn: 'View Accounting Report' },
    ],
  },
  {
    name: 'ลูกค้า',
    nameEn: 'Customers',
    permissions: [
      { key: 'customers.view', name: 'ดูข้อมูลลูกค้า', nameEn: 'View Customers' },
      { key: 'customers.create', name: 'เพิ่มลูกค้า', nameEn: 'Create Customers' },
      { key: 'customers.edit', name: 'แก้ไขลูกค้า', nameEn: 'Edit Customers' },
      { key: 'customers.delete', name: 'ลบลูกค้า', nameEn: 'Delete Customers' },
    ],
  },
  {
    name: 'รายงาน',
    nameEn: 'Reports',
    permissions: [
      { key: 'reports.sales', name: 'รายงานการขาย', nameEn: 'Sales Report' },
      { key: 'reports.inventory', name: 'รายงานคลังสินค้า', nameEn: 'Inventory Report' },
      { key: 'reports.production', name: 'รายงานการผลิต', nameEn: 'Production Report' },
      { key: 'reports.accounting', name: 'รายงานบัญชี', nameEn: 'Accounting Report' },
    ],
  },
  {
    name: 'ระบบ',
    nameEn: 'System',
    permissions: [
      { key: 'system.users.view', name: 'ดูผู้ใช้งาน', nameEn: 'View Users' },
      { key: 'system.users.manage', name: 'จัดการผู้ใช้งาน', nameEn: 'Manage Users' },
      { key: 'system.roles.view', name: 'ดูบทบาท', nameEn: 'View Roles' },
      { key: 'system.roles.manage', name: 'จัดการบทบาท', nameEn: 'Manage Roles' },
      { key: 'system.settings', name: 'ตั้งค่าระบบ', nameEn: 'System Settings' },
      { key: 'system.subscription', name: 'จัดการการสมัคร', nameEn: 'Manage Subscription' },
    ],
  },
];

const RoleManagementPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupName)
        ? prev.filter((g) => g !== groupName)
        : [...prev, groupName]
    );
  };

  const togglePermission = (permKey: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permKey)
        ? prev.filter((p) => p !== permKey)
        : [...prev, permKey]
    );
  };

  const toggleGroupPermissions = (group: PermissionGroup) => {
    const groupPerms = group.permissions.map((p) => p.key);
    const allSelected = groupPerms.every((p) => selectedPermissions.includes(p));
    
    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((p) => !groupPerms.includes(p)));
    } else {
      setSelectedPermissions((prev) => [...new Set([...prev, ...groupPerms])]);
    }
  };

  const columns: Column<Role>[] = [
    {
      key: 'name',
      header: 'ชื่อบทบาท',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${row.isSystem ? 'bg-primary-100 dark:bg-primary-900/20' : 'bg-secondary-100 dark:bg-secondary-700'}`}>
            <Shield className={`w-5 h-5 ${row.isSystem ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-500'}`} />
          </div>
          <div>
            <p className="font-medium text-secondary-900 dark:text-white">{value as string}</p>
            {row.isSystem && (
              <span className="text-xs text-primary-600 dark:text-primary-400">บทบาทระบบ</span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'รายละเอียด',
      render: (value) => (
        <span className="text-secondary-600 dark:text-secondary-400 text-sm">{value as string}</span>
      ),
    },
    {
      key: 'userCount',
      header: 'ผู้ใช้งาน',
      align: 'center',
      render: (value) => (
        <div className="flex items-center justify-center gap-1">
          <Users className="w-4 h-4 text-secondary-400" />
          <span className="font-medium text-secondary-900 dark:text-white">{value as number}</span>
        </div>
      ),
    },
    {
      key: 'permissions',
      header: 'สิทธิ์',
      align: 'center',
      render: (value, row) => {
        const perms = value as string[];
        const isFullAccess = perms.includes('*');
        return (
          <span className={`px-2 py-1 text-xs rounded-full ${
            isFullAccess
              ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400'
              : 'bg-secondary-100 text-secondary-800 dark:bg-secondary-700 dark:text-secondary-400'
          }`}>
            {isFullAccess ? 'สิทธิ์เต็ม' : `${perms.length} สิทธิ์`}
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
              setSelectedRole(row);
              setSelectedPermissions(row.permissions);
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
              setSelectedRole(row);
              setSelectedPermissions(row.permissions);
              setIsViewMode(false);
              setIsModalOpen(true);
            }}
            className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded"
            disabled={row.isSystem}
          >
            <Edit className={`w-4 h-4 ${row.isSystem ? 'text-secondary-300' : 'text-secondary-500'}`} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Delete
            }}
            className="p-1.5 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded"
            disabled={row.isSystem || row.userCount > 0}
          >
            <Trash2 className={`w-4 h-4 ${row.isSystem || row.userCount > 0 ? 'text-secondary-300' : 'text-danger-500'}`} />
          </button>
        </div>
      ),
    },
  ];

  const handleCreateNew = () => {
    setSelectedRole(null);
    setSelectedPermissions([]);
    setIsViewMode(false);
    setIsModalOpen(true);
    setExpandedGroups(permissionGroups.map((g) => g.name));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            จัดการบทบาท & สิทธิ์
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            กำหนดบทบาทและสิทธิ์การเข้าถึงในระบบ
          </p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={handleCreateNew}>
          สร้างบทบาทใหม่
        </Button>
      </div>

      {/* Data Table */}
      <div className="card p-0">
        <div className="p-5">
          <DataTable
            columns={columns}
            data={mockRoles}
            searchable
            searchPlaceholder="ค้นหาบทบาท..."
            pagination
            pageSize={10}
            onRowClick={(row) => {
              setSelectedRole(row);
              setSelectedPermissions(row.permissions);
              setIsViewMode(true);
              setIsModalOpen(true);
              setExpandedGroups([]);
            }}
          />
        </div>
      </div>

      {/* Role Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isViewMode ? 'รายละเอียดบทบาท' : selectedRole ? 'แก้ไขบทบาท' : 'สร้างบทบาทใหม่'}
        size="xl"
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
        <div className="space-y-6">
          {/* Role Info */}
          <div className="space-y-4">
            <Input
              label="ชื่อบทบาท"
              defaultValue={selectedRole?.name}
              disabled={isViewMode || selectedRole?.isSystem}
              required
              placeholder="เช่น Sales Manager"
            />
            <Textarea
              label="รายละเอียด"
              defaultValue={selectedRole?.description}
              disabled={isViewMode || selectedRole?.isSystem}
              placeholder="อธิบายหน้าที่ของบทบาทนี้"
            />
          </div>

          {/* Permissions */}
          <div>
            <h4 className="font-medium text-secondary-900 dark:text-white mb-3 flex items-center gap-2">
              <Settings className="w-4 h-4" />
              สิทธิ์การใช้งาน
            </h4>
            
            {selectedRole?.permissions.includes('*') ? (
              <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <p className="text-primary-800 dark:text-primary-200 font-medium">
                  ✓ บทบาทนี้มีสิทธิ์เข้าถึงทุกฟังก์ชันในระบบ (Full Access)
                </p>
              </div>
            ) : (
              <div className="border border-secondary-200 dark:border-secondary-700 rounded-lg divide-y divide-secondary-200 dark:divide-secondary-700 max-h-96 overflow-y-auto">
                {permissionGroups.map((group) => {
                  const isExpanded = expandedGroups.includes(group.name);
                  const groupPerms = group.permissions.map((p) => p.key);
                  const selectedCount = groupPerms.filter((p) => selectedPermissions.includes(p)).length;
                  const allSelected = selectedCount === groupPerms.length;
                  const someSelected = selectedCount > 0 && !allSelected;

                  return (
                    <div key={group.name}>
                      <div
                        className={`flex items-center justify-between p-3 cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-800/50 ${
                          isExpanded ? 'bg-secondary-50 dark:bg-secondary-800/50' : ''
                        }`}
                        onClick={() => toggleGroup(group.name)}
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-secondary-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-secondary-400" />
                          )}
                          {!isViewMode && !selectedRole?.isSystem && (
                            <input
                              type="checkbox"
                              checked={allSelected}
                              ref={(el) => {
                                if (el) el.indeterminate = someSelected;
                              }}
                              onChange={(e) => {
                                e.stopPropagation();
                                toggleGroupPermissions(group);
                              }}
                              className="w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                            />
                          )}
                          <span className="font-medium text-secondary-900 dark:text-white">
                            {group.name}
                          </span>
                        </div>
                        <span className="text-sm text-secondary-500">
                          {selectedCount} / {group.permissions.length}
                        </span>
                      </div>
                      {isExpanded && (
                        <div className="px-3 pb-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {group.permissions.map((perm) => {
                            const isChecked = selectedPermissions.includes(perm.key);
                            return (
                              <label
                                key={perm.key}
                                className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
                                  isChecked
                                    ? 'bg-primary-50 dark:bg-primary-900/20'
                                    : 'hover:bg-secondary-50 dark:hover:bg-secondary-800/50'
                                } ${isViewMode || selectedRole?.isSystem ? 'cursor-default' : ''}`}
                              >
                                {!isViewMode && !selectedRole?.isSystem ? (
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => togglePermission(perm.key)}
                                    className="w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                                  />
                                ) : (
                                  <span className={`w-4 h-4 flex items-center justify-center ${isChecked ? 'text-primary-600' : 'text-secondary-300'}`}>
                                    {isChecked ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                                  </span>
                                )}
                                <span className={`text-sm ${isChecked ? 'text-primary-700 dark:text-primary-300' : 'text-secondary-600 dark:text-secondary-400'}`}>
                                  {perm.name}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default RoleManagementPage;
