import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users,
  Plus,
  Search,
  Filter,
  Download,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Phone,
  Mail,
  Building2,
  Calendar,
  Briefcase,
  Award,
  UserCog,
} from 'lucide-react';
import { Button, Input, Select, Card, Modal, DataTable, Textarea } from '../../components/ui';
import { formatDate } from '../../lib/utils';

interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'intern';
  status: 'active' | 'inactive' | 'on-leave' | 'resigned';
  hireDate: string;
  reportTo?: string;
  salary?: number;
  avatar?: string;
  skills: string[];
  address?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relation: string;
  };
}

const mockEmployees: Employee[] = [
  {
    id: '1',
    employeeCode: 'EMP-001',
    firstName: 'สมชาย',
    lastName: 'ใจดี',
    email: 'somchai@company.com',
    phone: '081-234-5678',
    department: 'ฝ่ายผลิต',
    position: 'ผู้จัดการฝ่ายผลิต',
    employmentType: 'full-time',
    status: 'active',
    hireDate: '2018-03-15',
    salary: 85000,
    skills: ['การบริหารจัดการ', 'Lean Manufacturing', 'Six Sigma'],
    address: '123 ถนนสุขุมวิท กรุงเทพฯ',
    emergencyContact: {
      name: 'นางสาวสมหญิง ใจดี',
      phone: '089-123-4567',
      relation: 'ภรรยา',
    },
  },
  {
    id: '2',
    employeeCode: 'EMP-002',
    firstName: 'สมหญิง',
    lastName: 'รักงาน',
    email: 'somying@company.com',
    phone: '082-345-6789',
    department: 'ฝ่ายขาย',
    position: 'พนักงานขายอาวุโส',
    employmentType: 'full-time',
    status: 'active',
    hireDate: '2019-06-01',
    reportTo: 'สมชาย ใจดี',
    salary: 55000,
    skills: ['การขาย', 'การเจรจาต่อรอง', 'CRM'],
  },
  {
    id: '3',
    employeeCode: 'EMP-003',
    firstName: 'วิภา',
    lastName: 'จันทร์ดี',
    email: 'wipa@company.com',
    phone: '083-456-7890',
    department: 'ฝ่ายควบคุมคุณภาพ',
    position: 'QC Engineer',
    employmentType: 'full-time',
    status: 'active',
    hireDate: '2020-01-15',
    salary: 45000,
    skills: ['ISO 9001', 'Statistical Analysis', 'Quality Control'],
  },
  {
    id: '4',
    employeeCode: 'EMP-004',
    firstName: 'ประยุทธ์',
    lastName: 'ช่างเก่ง',
    email: 'prayuth@company.com',
    phone: '084-567-8901',
    department: 'ฝ่ายซ่อมบำรุง',
    position: 'หัวหน้าช่างซ่อมบำรุง',
    employmentType: 'full-time',
    status: 'active',
    hireDate: '2017-08-20',
    salary: 48000,
    skills: ['ซ่อมบำรุงเครื่องจักร', 'ระบบไฟฟ้า', 'PLC'],
  },
  {
    id: '5',
    employeeCode: 'EMP-005',
    firstName: 'สมศักดิ์',
    lastName: 'ซ่อมเก่ง',
    email: 'somsak@company.com',
    phone: '085-678-9012',
    department: 'ฝ่ายซ่อมบำรุง',
    position: 'ช่างซ่อมบำรุง',
    employmentType: 'full-time',
    status: 'on-leave',
    hireDate: '2021-02-01',
    reportTo: 'ประยุทธ์ ช่างเก่ง',
    salary: 32000,
    skills: ['ซ่อมบำรุงเครื่องจักร', 'งานเชื่อม'],
  },
  {
    id: '6',
    employeeCode: 'EMP-006',
    firstName: 'ศิริพร',
    lastName: 'บัญชีดี',
    email: 'siriporn@company.com',
    phone: '086-789-0123',
    department: 'ฝ่ายบัญชี',
    position: 'นักบัญชี',
    employmentType: 'full-time',
    status: 'active',
    hireDate: '2019-11-01',
    salary: 38000,
    skills: ['บัญชี', 'ภาษี', 'SAP'],
  },
  {
    id: '7',
    employeeCode: 'EMP-007',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john@company.com',
    phone: '087-890-1234',
    department: 'ฝ่ายผลิต',
    position: 'Production Intern',
    employmentType: 'intern',
    status: 'active',
    hireDate: '2024-01-15',
    skills: ['Production Planning'],
  },
  {
    id: '8',
    employeeCode: 'EMP-008',
    firstName: 'อดีต',
    lastName: 'พนักงาน',
    email: 'adeet@company.com',
    phone: '088-901-2345',
    department: 'ฝ่ายขาย',
    position: 'พนักงานขาย',
    employmentType: 'full-time',
    status: 'resigned',
    hireDate: '2020-05-01',
    skills: ['การขาย'],
  },
];

const statusConfig = {
  active: {
    label: 'ปฏิบัติงาน',
    labelEn: 'Active',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  inactive: {
    label: 'ไม่ได้ใช้งาน',
    labelEn: 'Inactive',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: XCircle,
  },
  'on-leave': {
    label: 'ลา',
    labelEn: 'On Leave',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: Calendar,
  },
  resigned: {
    label: 'ลาออก',
    labelEn: 'Resigned',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: XCircle,
  },
};

const employmentTypeConfig = {
  'full-time': {
    label: 'พนักงานประจำ',
    labelEn: 'Full-time',
  },
  'part-time': {
    label: 'พาร์ทไทม์',
    labelEn: 'Part-time',
  },
  contract: {
    label: 'สัญญาจ้าง',
    labelEn: 'Contract',
  },
  intern: {
    label: 'นักศึกษาฝึกงาน',
    labelEn: 'Intern',
  },
};

export const EmployeeListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [employees] = useState<Employee[]>(mockEmployees);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);

  const departments = [...new Set(employees.map((e) => e.department))];

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || employee.status === statusFilter;
    const matchesDepartment = departmentFilter === 'all' || employee.department === departmentFilter;
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const handleViewDetail = (employee: Employee) => {
    setSelectedEmployee(employee);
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
      key: 'employeeCode',
      header: i18n.language === 'th' ? 'รหัสพนักงาน' : 'Employee ID',
      sortable: true,
      render: (value: string) => (
        <span className="font-medium text-primary-600 dark:text-primary-400">{value}</span>
      ),
    },
    {
      key: 'name',
      header: i18n.language === 'th' ? 'ชื่อ-นามสกุล' : 'Name',
      sortable: true,
      render: (_: unknown, row: Employee) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-600 dark:text-primary-400 font-medium">
            {row.firstName.charAt(0)}
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">
              {row.firstName} {row.lastName}
            </div>
            <div className="text-sm text-gray-500">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: i18n.language === 'th' ? 'แผนก' : 'Department',
      sortable: true,
      render: (value: string) => (
        <span className="text-gray-600 dark:text-gray-400">{value}</span>
      ),
    },
    {
      key: 'position',
      header: i18n.language === 'th' ? 'ตำแหน่ง' : 'Position',
      render: (value: string, row: Employee) => (
        <div>
          <div className="font-medium">{value}</div>
          <div className="text-sm text-gray-500">
            {i18n.language === 'th'
              ? employmentTypeConfig[row.employmentType].label
              : employmentTypeConfig[row.employmentType].labelEn}
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: i18n.language === 'th' ? 'โทรศัพท์' : 'Phone',
      render: (value: string) => (
        <span className="text-gray-600 dark:text-gray-400">{value}</span>
      ),
    },
    {
      key: 'hireDate',
      header: i18n.language === 'th' ? 'วันที่เริ่มงาน' : 'Hire Date',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    {
      key: 'status',
      header: i18n.language === 'th' ? 'สถานะ' : 'Status',
      render: (value: Employee['status']) => {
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
      render: (_: unknown, row: Employee) => (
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
                <button
                  onClick={() => {
                    setSelectedEmployee(row);
                    setIsCreateModalOpen(true);
                    setShowActions(null);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Edit className="w-4 h-4" />
                  {i18n.language === 'th' ? 'แก้ไข' : 'Edit'}
                </button>
                <button
                  onClick={() => console.log('Attendance:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Calendar className="w-4 h-4" />
                  {i18n.language === 'th' ? 'ดูประวัติการเข้างาน' : 'Attendance History'}
                </button>
                <button
                  onClick={() => console.log('Permissions:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <UserCog className="w-4 h-4" />
                  {i18n.language === 'th' ? 'จัดการสิทธิ์' : 'Manage Permissions'}
                </button>
                <hr className="my-1 border-gray-200 dark:border-gray-700" />
                <button
                  onClick={() => {
                    console.log('Deactivate:', row.id);
                    setShowActions(null);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Trash2 className="w-4 h-4" />
                  {i18n.language === 'th' ? 'ลบ' : 'Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Calculate summary stats
  const totalEmployees = employees.filter((e) => e.status !== 'resigned').length;
  const activeEmployees = employees.filter((e) => e.status === 'active').length;
  const onLeaveEmployees = employees.filter((e) => e.status === 'on-leave').length;
  const newThisMonth = employees.filter((e) => {
    const hireDate = new Date(e.hireDate);
    const now = new Date();
    return hireDate.getMonth() === now.getMonth() && hireDate.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.language === 'th' ? 'พนักงาน' : 'Employees'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {i18n.language === 'th'
              ? 'จัดการข้อมูลพนักงานและประวัติการทำงาน'
              : 'Manage employee information and work history'}
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {i18n.language === 'th' ? 'เพิ่มพนักงาน' : 'Add Employee'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'พนักงานทั้งหมด' : 'Total Employees'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {totalEmployees}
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
                {i18n.language === 'th' ? 'ปฏิบัติงาน' : 'Active'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {activeEmployees}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <Calendar className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ลางาน' : 'On Leave'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {onLeaveEmployees}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ใหม่เดือนนี้' : 'New This Month'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {newThisMonth}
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
              placeholder={i18n.language === 'th' ? 'ค้นหาพนักงาน...' : 'Search employees...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <Select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            options={[
              { value: 'all', label: i18n.language === 'th' ? 'ทุกแผนก' : 'All Departments' },
              ...departments.map((d) => ({ value: d, label: d })),
            ]}
            className="w-full sm:w-48"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: i18n.language === 'th' ? 'ทุกสถานะ' : 'All Status' },
              { value: 'active', label: i18n.language === 'th' ? 'ปฏิบัติงาน' : 'Active' },
              { value: 'on-leave', label: i18n.language === 'th' ? 'ลา' : 'On Leave' },
              { value: 'resigned', label: i18n.language === 'th' ? 'ลาออก' : 'Resigned' },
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
          data={filteredEmployees}
          columns={columns}
          pageSize={10}
          onRowClick={handleViewDetail}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`${selectedEmployee?.firstName} ${selectedEmployee?.lastName}`}
        size="lg"
      >
        {selectedEmployee && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-600 dark:text-primary-400 text-2xl font-bold">
                {selectedEmployee.firstName.charAt(0)}
              </div>
              <div>
                <h3 className="text-xl font-bold">
                  {selectedEmployee.firstName} {selectedEmployee.lastName}
                </h3>
                <p className="text-gray-500">{selectedEmployee.employeeCode}</p>
                {(() => {
                  const config = statusConfig[selectedEmployee.status];
                  const Icon = config.icon;
                  return (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color} mt-2`}>
                      <Icon className="w-3 h-3" />
                      {i18n.language === 'th' ? config.label : config.labelEn}
                    </span>
                  );
                })()}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'อีเมล' : 'Email'}
                </label>
                <p className="font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {selectedEmployee.email}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'โทรศัพท์' : 'Phone'}
                </label>
                <p className="font-medium flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  {selectedEmployee.phone}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'แผนก' : 'Department'}
                </label>
                <p className="font-medium flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  {selectedEmployee.department}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ตำแหน่ง' : 'Position'}
                </label>
                <p className="font-medium flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-gray-400" />
                  {selectedEmployee.position}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ประเภทการจ้าง' : 'Employment Type'}
                </label>
                <p className="font-medium">
                  {i18n.language === 'th'
                    ? employmentTypeConfig[selectedEmployee.employmentType].label
                    : employmentTypeConfig[selectedEmployee.employmentType].labelEn}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'วันที่เริ่มงาน' : 'Hire Date'}
                </label>
                <p className="font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  {formatDate(selectedEmployee.hireDate)}
                </p>
              </div>
              {selectedEmployee.reportTo && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'รายงานต่อ' : 'Reports To'}
                  </label>
                  <p className="font-medium">{selectedEmployee.reportTo}</p>
                </div>
              )}
              {selectedEmployee.salary && (
                <div>
                  <label className="text-sm text-gray-500">
                    {i18n.language === 'th' ? 'เงินเดือน' : 'Salary'}
                  </label>
                  <p className="font-medium text-green-600 dark:text-green-400">
                    {formatCurrency(selectedEmployee.salary)}
                  </p>
                </div>
              )}
            </div>

            {selectedEmployee.skills.length > 0 && (
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ทักษะ' : 'Skills'}
                </label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedEmployee.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 text-sm bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedEmployee.emergencyContact && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 p-4 rounded-lg">
                <h4 className="font-medium text-red-800 dark:text-red-300 mb-2">
                  {i18n.language === 'th' ? 'ผู้ติดต่อฉุกเฉิน' : 'Emergency Contact'}
                </h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">{i18n.language === 'th' ? 'ชื่อ' : 'Name'}: </span>
                    <span className="font-medium">{selectedEmployee.emergencyContact.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">{i18n.language === 'th' ? 'โทร' : 'Phone'}: </span>
                    <span className="font-medium">{selectedEmployee.emergencyContact.phone}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">{i18n.language === 'th' ? 'ความสัมพันธ์' : 'Relation'}: </span>
                    <span className="font-medium">{selectedEmployee.emergencyContact.relation}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                {i18n.language === 'th' ? 'ปิด' : 'Close'}
              </Button>
              <Button
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setIsCreateModalOpen(true);
                }}
              >
                <Edit className="w-4 h-4 mr-2" />
                {i18n.language === 'th' ? 'แก้ไขข้อมูล' : 'Edit Profile'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setSelectedEmployee(null);
        }}
        title={
          selectedEmployee
            ? i18n.language === 'th'
              ? 'แก้ไขข้อมูลพนักงาน'
              : 'Edit Employee'
            : i18n.language === 'th'
            ? 'เพิ่มพนักงานใหม่'
            : 'Add New Employee'
        }
        size="lg"
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={i18n.language === 'th' ? 'รหัสพนักงาน' : 'Employee Code'}
              defaultValue={selectedEmployee?.employeeCode || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'ชื่อ' : 'First Name'}
              defaultValue={selectedEmployee?.firstName || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'นามสกุล' : 'Last Name'}
              defaultValue={selectedEmployee?.lastName || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'อีเมล' : 'Email'}
              type="email"
              defaultValue={selectedEmployee?.email || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'โทรศัพท์' : 'Phone'}
              defaultValue={selectedEmployee?.phone || ''}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'แผนก' : 'Department'}
              options={[
                { value: '', label: i18n.language === 'th' ? 'เลือกแผนก' : 'Select Department' },
                ...departments.map((d) => ({ value: d, label: d })),
              ]}
              defaultValue={selectedEmployee?.department || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'ตำแหน่ง' : 'Position'}
              defaultValue={selectedEmployee?.position || ''}
              required
            />
            <Select
              label={i18n.language === 'th' ? 'ประเภทการจ้าง' : 'Employment Type'}
              options={[
                { value: 'full-time', label: i18n.language === 'th' ? 'พนักงานประจำ' : 'Full-time' },
                { value: 'part-time', label: i18n.language === 'th' ? 'พาร์ทไทม์' : 'Part-time' },
                { value: 'contract', label: i18n.language === 'th' ? 'สัญญาจ้าง' : 'Contract' },
                { value: 'intern', label: i18n.language === 'th' ? 'นักศึกษาฝึกงาน' : 'Intern' },
              ]}
              defaultValue={selectedEmployee?.employmentType || 'full-time'}
            />
            <Input
              label={i18n.language === 'th' ? 'วันที่เริ่มงาน' : 'Hire Date'}
              type="date"
              defaultValue={selectedEmployee?.hireDate || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'เงินเดือน' : 'Salary'}
              type="number"
              defaultValue={selectedEmployee?.salary?.toString() || ''}
            />
          </div>

          <div>
            <Textarea
              label={i18n.language === 'th' ? 'ที่อยู่' : 'Address'}
              defaultValue={selectedEmployee?.address || ''}
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsCreateModalOpen(false);
                setSelectedEmployee(null);
              }}
            >
              {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
            </Button>
            <Button type="submit">
              {selectedEmployee
                ? i18n.language === 'th'
                  ? 'บันทึกการแก้ไข'
                  : 'Save Changes'
                : i18n.language === 'th'
                ? 'เพิ่มพนักงาน'
                : 'Add Employee'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EmployeeListPage;
