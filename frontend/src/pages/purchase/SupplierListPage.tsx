import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Building2,
  Plus,
  Search,
  Filter,
  Download,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Star,
  StarOff,
  CheckCircle,
  XCircle,
  FileText,
  Package,
} from 'lucide-react';
import { Button, Input, Select, Card, Modal, DataTable, Textarea } from '../../components/ui';

interface Supplier {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxId: string;
  paymentTerms: string;
  status: 'active' | 'inactive' | 'blocked';
  rating: number;
  isPreferred: boolean;
  totalOrders: number;
  totalPurchaseAmount: number;
  lastOrderDate?: string;
  categories: string[];
  notes?: string;
}

const mockSuppliers: Supplier[] = [
  {
    id: '1',
    code: 'SUP-001',
    name: 'บริษัท วัตถุดิบไทย จำกัด',
    contactPerson: 'คุณสมศักดิ์ มั่งมี',
    email: 'somsak@rawmaterials.co.th',
    phone: '02-123-4567',
    address: '123 ถนนสุขุมวิท',
    city: 'กรุงเทพมหานคร',
    country: 'Thailand',
    taxId: '0105561234567',
    paymentTerms: 'Net 30',
    status: 'active',
    rating: 5,
    isPreferred: true,
    totalOrders: 156,
    totalPurchaseAmount: 8500000,
    lastOrderDate: '2024-01-20',
    categories: ['วัตถุดิบ', 'เคมีภัณฑ์'],
  },
  {
    id: '2',
    code: 'SUP-002',
    name: 'Global Parts International',
    contactPerson: 'John Smith',
    email: 'john@globalparts.com',
    phone: '+1-555-123-4567',
    address: '456 Industrial Ave',
    city: 'Los Angeles',
    country: 'USA',
    taxId: 'US12-3456789',
    paymentTerms: 'Net 45',
    status: 'active',
    rating: 4,
    isPreferred: false,
    totalOrders: 45,
    totalPurchaseAmount: 12500000,
    lastOrderDate: '2024-01-15',
    categories: ['อะไหล่', 'อุปกรณ์'],
  },
  {
    id: '3',
    code: 'SUP-003',
    name: 'บริษัท บรรจุภัณฑ์สยาม จำกัด',
    contactPerson: 'คุณวิภา จันทร์ดี',
    email: 'wipa@siampackaging.co.th',
    phone: '02-987-6543',
    address: '789 ถนนพระราม 9',
    city: 'กรุงเทพมหานคร',
    country: 'Thailand',
    taxId: '0105567891234',
    paymentTerms: 'Net 15',
    status: 'active',
    rating: 4,
    isPreferred: true,
    totalOrders: 89,
    totalPurchaseAmount: 3200000,
    lastOrderDate: '2024-01-22',
    categories: ['บรรจุภัณฑ์'],
  },
  {
    id: '4',
    code: 'SUP-004',
    name: 'China Steel Manufacturing',
    contactPerson: 'Li Wei',
    email: 'liwei@chinasteel.cn',
    phone: '+86-21-5555-1234',
    address: '100 Industrial Zone',
    city: 'Shanghai',
    country: 'China',
    taxId: 'CN91310000MA1FL',
    paymentTerms: 'Net 60',
    status: 'inactive',
    rating: 3,
    isPreferred: false,
    totalOrders: 12,
    totalPurchaseAmount: 5800000,
    lastOrderDate: '2023-11-10',
    categories: ['เหล็ก', 'โลหะ'],
    notes: 'หยุดสั่งซื้อชั่วคราว เนื่องจากปัญหาการขนส่ง',
  },
  {
    id: '5',
    code: 'SUP-005',
    name: 'บริษัท อุปกรณ์ไฟฟ้าภาคใต้ จำกัด',
    contactPerson: 'คุณประยุทธ์ ช่างเก่ง',
    email: 'prayuth@southernelectric.co.th',
    phone: '074-123-4567',
    address: '55 ถนนราษฎร์อุทิศ',
    city: 'หาดใหญ่',
    country: 'Thailand',
    taxId: '0905512345678',
    paymentTerms: 'Net 30',
    status: 'blocked',
    rating: 2,
    isPreferred: false,
    totalOrders: 23,
    totalPurchaseAmount: 890000,
    lastOrderDate: '2023-09-15',
    categories: ['อุปกรณ์ไฟฟ้า'],
    notes: 'ถูกระงับเนื่องจากปัญหาคุณภาพสินค้า',
  },
];

const statusConfig = {
  active: {
    label: 'ใช้งาน',
    labelEn: 'Active',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  inactive: {
    label: 'ไม่ใช้งาน',
    labelEn: 'Inactive',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    icon: XCircle,
  },
  blocked: {
    label: 'ระงับ',
    labelEn: 'Blocked',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: XCircle,
  },
};

export const SupplierListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [suppliers] = useState<Supplier[]>(mockSuppliers);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);

  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesSearch =
      supplier.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.contactPerson.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || supplier.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewDetail = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsDetailModalOpen(true);
    setShowActions(null);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const renderRating = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-300 dark:text-gray-600'
            }`}
          />
        ))}
      </div>
    );
  };

  const columns = [
    {
      key: 'code',
      header: i18n.language === 'th' ? 'รหัส' : 'Code',
      sortable: true,
      render: (value: string, row: Supplier) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-primary-600 dark:text-primary-400">{value}</span>
          {row.isPreferred && (
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          )}
        </div>
      ),
    },
    {
      key: 'name',
      header: i18n.language === 'th' ? 'ชื่อผู้จำหน่าย' : 'Supplier Name',
      sortable: true,
      render: (value: string, row: Supplier) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">{value}</div>
          <div className="text-sm text-gray-500 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {row.city}, {row.country}
          </div>
        </div>
      ),
    },
    {
      key: 'contactPerson',
      header: i18n.language === 'th' ? 'ผู้ติดต่อ' : 'Contact Person',
      render: (value: string, row: Supplier) => (
        <div>
          <div className="font-medium">{value}</div>
          <div className="text-sm text-gray-500 flex items-center gap-1">
            <Phone className="w-3 h-3" />
            {row.phone}
          </div>
        </div>
      ),
    },
    {
      key: 'categories',
      header: i18n.language === 'th' ? 'หมวดหมู่' : 'Categories',
      render: (value: string[]) => (
        <div className="flex flex-wrap gap-1">
          {value.map((cat, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded-full"
            >
              {cat}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'rating',
      header: i18n.language === 'th' ? 'คะแนน' : 'Rating',
      render: (value: number) => renderRating(value),
    },
    {
      key: 'totalOrders',
      header: i18n.language === 'th' ? 'ยอดสั่งซื้อ' : 'Orders',
      sortable: true,
      render: (value: number, row: Supplier) => (
        <div className="text-right">
          <div className="font-medium">{value} รายการ</div>
          <div className="text-sm text-gray-500">{formatCurrency(row.totalPurchaseAmount)}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: i18n.language === 'th' ? 'สถานะ' : 'Status',
      render: (value: Supplier['status']) => {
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
      render: (_: unknown, row: Supplier) => (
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
                    setSelectedSupplier(row);
                    setIsCreateModalOpen(true);
                    setShowActions(null);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Edit className="w-4 h-4" />
                  {i18n.language === 'th' ? 'แก้ไข' : 'Edit'}
                </button>
                <button
                  onClick={() => {
                    console.log('Toggle preferred:', row.id);
                    setShowActions(null);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-yellow-600 dark:text-yellow-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  {row.isPreferred ? (
                    <>
                      <StarOff className="w-4 h-4" />
                      {i18n.language === 'th' ? 'ยกเลิกผู้จำหน่ายหลัก' : 'Remove Preferred'}
                    </>
                  ) : (
                    <>
                      <Star className="w-4 h-4" />
                      {i18n.language === 'th' ? 'ตั้งเป็นผู้จำหน่ายหลัก' : 'Set as Preferred'}
                    </>
                  )}
                </button>
                <button
                  onClick={() => console.log('Create PO for:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <FileText className="w-4 h-4" />
                  {i18n.language === 'th' ? 'สร้างใบสั่งซื้อ' : 'Create PO'}
                </button>
                <button
                  onClick={() => console.log('View orders for:', row.id)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Package className="w-4 h-4" />
                  {i18n.language === 'th' ? 'ดูประวัติสั่งซื้อ' : 'View Order History'}
                </button>
                <hr className="my-1 border-gray-200 dark:border-gray-700" />
                <button
                  onClick={() => {
                    console.log('Deleting:', row.id);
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
  const totalSuppliers = filteredSuppliers.length;
  const activeSuppliers = filteredSuppliers.filter((s) => s.status === 'active').length;
  const preferredSuppliers = filteredSuppliers.filter((s) => s.isPreferred).length;
  const totalPurchaseValue = filteredSuppliers.reduce((sum, s) => sum + s.totalPurchaseAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.language === 'th' ? 'ผู้จำหน่าย' : 'Suppliers'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {i18n.language === 'th'
              ? 'จัดการข้อมูลผู้จำหน่ายและติดตามประวัติการสั่งซื้อ'
              : 'Manage supplier information and track purchase history'}
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {i18n.language === 'th' ? 'เพิ่มผู้จำหน่าย' : 'Add Supplier'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ผู้จำหน่ายทั้งหมด' : 'Total Suppliers'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {totalSuppliers}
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
                {i18n.language === 'th' ? 'ใช้งาน' : 'Active'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {activeSuppliers}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ผู้จำหน่ายหลัก' : 'Preferred'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {preferredSuppliers}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Package className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {i18n.language === 'th' ? 'ยอดซื้อรวม' : 'Total Purchases'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalPurchaseValue)}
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
              placeholder={i18n.language === 'th' ? 'ค้นหาผู้จำหน่าย...' : 'Search suppliers...'}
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
              { value: 'active', label: i18n.language === 'th' ? 'ใช้งาน' : 'Active' },
              { value: 'inactive', label: i18n.language === 'th' ? 'ไม่ใช้งาน' : 'Inactive' },
              { value: 'blocked', label: i18n.language === 'th' ? 'ระงับ' : 'Blocked' },
            ]}
            className="w-full sm:w-40"
          />
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            {i18n.language === 'th' ? 'ตัวกรองเพิ่มเติม' : 'More Filters'}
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
          data={filteredSuppliers}
          columns={columns}
          pageSize={10}
          onRowClick={handleViewDetail}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`${i18n.language === 'th' ? 'ผู้จำหน่าย' : 'Supplier'}: ${selectedSupplier?.name}`}
        size="lg"
      >
        {selectedSupplier && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold">{selectedSupplier.name}</h3>
                  {selectedSupplier.isPreferred && (
                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  )}
                </div>
                <p className="text-gray-500">{selectedSupplier.code}</p>
              </div>
              {renderRating(selectedSupplier.rating)}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ผู้ติดต่อ' : 'Contact Person'}
                </label>
                <p className="font-medium">{selectedSupplier.contactPerson}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'อีเมล' : 'Email'}
                </label>
                <p className="font-medium flex items-center gap-1">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {selectedSupplier.email}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'โทรศัพท์' : 'Phone'}
                </label>
                <p className="font-medium flex items-center gap-1">
                  <Phone className="w-4 h-4 text-gray-400" />
                  {selectedSupplier.phone}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'เลขประจำตัวผู้เสียภาษี' : 'Tax ID'}
                </label>
                <p className="font-medium">{selectedSupplier.taxId}</p>
              </div>
              <div className="col-span-2">
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ที่อยู่' : 'Address'}
                </label>
                <p className="font-medium flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  {selectedSupplier.address}, {selectedSupplier.city}, {selectedSupplier.country}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'เงื่อนไขการชำระ' : 'Payment Terms'}
                </label>
                <p className="font-medium">{selectedSupplier.paymentTerms}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'หมวดหมู่' : 'Categories'}
                </label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedSupplier.categories.map((cat, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                  {selectedSupplier.totalOrders}
                </p>
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'รายการสั่งซื้อ' : 'Total Orders'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(selectedSupplier.totalPurchaseAmount)}
                </p>
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'ยอดซื้อรวม' : 'Total Purchase'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {selectedSupplier.lastOrderDate
                    ? new Date(selectedSupplier.lastOrderDate).toLocaleDateString('th-TH')
                    : '-'}
                </p>
                <p className="text-sm text-gray-500">
                  {i18n.language === 'th' ? 'สั่งซื้อล่าสุด' : 'Last Order'}
                </p>
              </div>
            </div>

            {selectedSupplier.notes && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 p-4 rounded-lg">
                <label className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
                  {i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
                </label>
                <p className="mt-1 text-yellow-800 dark:text-yellow-300">{selectedSupplier.notes}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                {i18n.language === 'th' ? 'ปิด' : 'Close'}
              </Button>
              <Button variant="outline">
                <FileText className="w-4 h-4 mr-2" />
                {i18n.language === 'th' ? 'ดูประวัติสั่งซื้อ' : 'View Orders'}
              </Button>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                {i18n.language === 'th' ? 'สร้างใบสั่งซื้อ' : 'Create PO'}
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
          setSelectedSupplier(null);
        }}
        title={
          selectedSupplier
            ? i18n.language === 'th'
              ? 'แก้ไขผู้จำหน่าย'
              : 'Edit Supplier'
            : i18n.language === 'th'
            ? 'เพิ่มผู้จำหน่ายใหม่'
            : 'Add New Supplier'
        }
        size="lg"
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={i18n.language === 'th' ? 'รหัสผู้จำหน่าย' : 'Supplier Code'}
              defaultValue={selectedSupplier?.code || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'ชื่อผู้จำหน่าย' : 'Supplier Name'}
              defaultValue={selectedSupplier?.name || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'ผู้ติดต่อ' : 'Contact Person'}
              defaultValue={selectedSupplier?.contactPerson || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'อีเมล' : 'Email'}
              type="email"
              defaultValue={selectedSupplier?.email || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'โทรศัพท์' : 'Phone'}
              defaultValue={selectedSupplier?.phone || ''}
              required
            />
            <Input
              label={i18n.language === 'th' ? 'เลขประจำตัวผู้เสียภาษี' : 'Tax ID'}
              defaultValue={selectedSupplier?.taxId || ''}
            />
            <div className="col-span-2">
              <Input
                label={i18n.language === 'th' ? 'ที่อยู่' : 'Address'}
                defaultValue={selectedSupplier?.address || ''}
              />
            </div>
            <Input
              label={i18n.language === 'th' ? 'เมือง' : 'City'}
              defaultValue={selectedSupplier?.city || ''}
            />
            <Select
              label={i18n.language === 'th' ? 'ประเทศ' : 'Country'}
              options={[
                { value: 'Thailand', label: 'Thailand' },
                { value: 'USA', label: 'USA' },
                { value: 'China', label: 'China' },
                { value: 'Japan', label: 'Japan' },
                { value: 'Germany', label: 'Germany' },
              ]}
              defaultValue={selectedSupplier?.country || 'Thailand'}
            />
            <Select
              label={i18n.language === 'th' ? 'เงื่อนไขการชำระ' : 'Payment Terms'}
              options={[
                { value: 'Net 15', label: 'Net 15' },
                { value: 'Net 30', label: 'Net 30' },
                { value: 'Net 45', label: 'Net 45' },
                { value: 'Net 60', label: 'Net 60' },
                { value: 'Cash', label: i18n.language === 'th' ? 'เงินสด' : 'Cash' },
              ]}
              defaultValue={selectedSupplier?.paymentTerms || 'Net 30'}
            />
            <Select
              label={i18n.language === 'th' ? 'สถานะ' : 'Status'}
              options={[
                { value: 'active', label: i18n.language === 'th' ? 'ใช้งาน' : 'Active' },
                { value: 'inactive', label: i18n.language === 'th' ? 'ไม่ใช้งาน' : 'Inactive' },
              ]}
              defaultValue={selectedSupplier?.status || 'active'}
            />
          </div>

          <div>
            <Textarea
              label={i18n.language === 'th' ? 'หมายเหตุ' : 'Notes'}
              defaultValue={selectedSupplier?.notes || ''}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsCreateModalOpen(false);
                setSelectedSupplier(null);
              }}
            >
              {i18n.language === 'th' ? 'ยกเลิก' : 'Cancel'}
            </Button>
            <Button type="submit">
              {selectedSupplier
                ? i18n.language === 'th'
                  ? 'บันทึกการแก้ไข'
                  : 'Save Changes'
                : i18n.language === 'th'
                ? 'เพิ่มผู้จำหน่าย'
                : 'Add Supplier'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SupplierListPage;
