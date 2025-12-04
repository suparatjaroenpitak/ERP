import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Plus,
  Download,
  Upload,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  ChevronRight,
  ChevronDown,
  Folder,
  FileText,
  Building2,
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { cn } from '../../lib/utils';

interface Account {
  id: string;
  accountCode: string;
  accountName: string;
  accountNameTh: string;
  accountType: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  parentId: string | null;
  level: number;
  isActive: boolean;
  balance: number;
  description: string;
  children?: Account[];
}

const mockAccounts: Account[] = [
  {
    id: '1',
    accountCode: '1000',
    accountName: 'Assets',
    accountNameTh: 'สินทรัพย์',
    accountType: 'asset',
    parentId: null,
    level: 0,
    isActive: true,
    balance: 5500000,
    description: 'Total assets of the company',
    children: [
      {
        id: '1-1',
        accountCode: '1100',
        accountName: 'Current Assets',
        accountNameTh: 'สินทรัพย์หมุนเวียน',
        accountType: 'asset',
        parentId: '1',
        level: 1,
        isActive: true,
        balance: 2500000,
        description: 'Short-term assets',
        children: [
          {
            id: '1-1-1',
            accountCode: '1110',
            accountName: 'Cash and Cash Equivalents',
            accountNameTh: 'เงินสดและรายการเทียบเท่าเงินสด',
            accountType: 'asset',
            parentId: '1-1',
            level: 2,
            isActive: true,
            balance: 850000,
            description: 'Cash on hand and in banks',
          },
          {
            id: '1-1-2',
            accountCode: '1120',
            accountName: 'Accounts Receivable',
            accountNameTh: 'ลูกหนี้การค้า',
            accountType: 'asset',
            parentId: '1-1',
            level: 2,
            isActive: true,
            balance: 1200000,
            description: 'Trade receivables',
          },
          {
            id: '1-1-3',
            accountCode: '1130',
            accountName: 'Inventory',
            accountNameTh: 'สินค้าคงเหลือ',
            accountType: 'asset',
            parentId: '1-1',
            level: 2,
            isActive: true,
            balance: 450000,
            description: 'Inventory of goods',
          },
        ],
      },
      {
        id: '1-2',
        accountCode: '1200',
        accountName: 'Non-Current Assets',
        accountNameTh: 'สินทรัพย์ไม่หมุนเวียน',
        accountType: 'asset',
        parentId: '1',
        level: 1,
        isActive: true,
        balance: 3000000,
        description: 'Long-term assets',
        children: [
          {
            id: '1-2-1',
            accountCode: '1210',
            accountName: 'Property, Plant & Equipment',
            accountNameTh: 'ที่ดิน อาคาร และอุปกรณ์',
            accountType: 'asset',
            parentId: '1-2',
            level: 2,
            isActive: true,
            balance: 2800000,
            description: 'Fixed assets',
          },
        ],
      },
    ],
  },
  {
    id: '2',
    accountCode: '2000',
    accountName: 'Liabilities',
    accountNameTh: 'หนี้สิน',
    accountType: 'liability',
    parentId: null,
    level: 0,
    isActive: true,
    balance: 1800000,
    description: 'Total liabilities',
    children: [
      {
        id: '2-1',
        accountCode: '2100',
        accountName: 'Current Liabilities',
        accountNameTh: 'หนี้สินหมุนเวียน',
        accountType: 'liability',
        parentId: '2',
        level: 1,
        isActive: true,
        balance: 800000,
        description: 'Short-term liabilities',
        children: [
          {
            id: '2-1-1',
            accountCode: '2110',
            accountName: 'Accounts Payable',
            accountNameTh: 'เจ้าหนี้การค้า',
            accountType: 'liability',
            parentId: '2-1',
            level: 2,
            isActive: true,
            balance: 650000,
            description: 'Trade payables',
          },
        ],
      },
      {
        id: '2-2',
        accountCode: '2200',
        accountName: 'Non-Current Liabilities',
        accountNameTh: 'หนี้สินไม่หมุนเวียน',
        accountType: 'liability',
        parentId: '2',
        level: 1,
        isActive: true,
        balance: 1000000,
        description: 'Long-term liabilities',
      },
    ],
  },
  {
    id: '3',
    accountCode: '3000',
    accountName: 'Equity',
    accountNameTh: 'ส่วนของผู้ถือหุ้น',
    accountType: 'equity',
    parentId: null,
    level: 0,
    isActive: true,
    balance: 3700000,
    description: 'Total equity',
    children: [
      {
        id: '3-1',
        accountCode: '3100',
        accountName: 'Share Capital',
        accountNameTh: 'ทุนจดทะเบียน',
        accountType: 'equity',
        parentId: '3',
        level: 1,
        isActive: true,
        balance: 2000000,
        description: 'Registered capital',
      },
      {
        id: '3-2',
        accountCode: '3200',
        accountName: 'Retained Earnings',
        accountNameTh: 'กำไรสะสม',
        accountType: 'equity',
        parentId: '3',
        level: 1,
        isActive: true,
        balance: 1700000,
        description: 'Accumulated profits',
      },
    ],
  },
  {
    id: '4',
    accountCode: '4000',
    accountName: 'Revenue',
    accountNameTh: 'รายได้',
    accountType: 'revenue',
    parentId: null,
    level: 0,
    isActive: true,
    balance: 8500000,
    description: 'Total revenue',
    children: [
      {
        id: '4-1',
        accountCode: '4100',
        accountName: 'Sales Revenue',
        accountNameTh: 'รายได้จากการขาย',
        accountType: 'revenue',
        parentId: '4',
        level: 1,
        isActive: true,
        balance: 8000000,
        description: 'Revenue from sales',
      },
      {
        id: '4-2',
        accountCode: '4200',
        accountName: 'Other Income',
        accountNameTh: 'รายได้อื่น',
        accountType: 'revenue',
        parentId: '4',
        level: 1,
        isActive: true,
        balance: 500000,
        description: 'Other operating income',
      },
    ],
  },
  {
    id: '5',
    accountCode: '5000',
    accountName: 'Expenses',
    accountNameTh: 'ค่าใช้จ่าย',
    accountType: 'expense',
    parentId: null,
    level: 0,
    isActive: true,
    balance: 6800000,
    description: 'Total expenses',
    children: [
      {
        id: '5-1',
        accountCode: '5100',
        accountName: 'Cost of Goods Sold',
        accountNameTh: 'ต้นทุนขาย',
        accountType: 'expense',
        parentId: '5',
        level: 1,
        isActive: true,
        balance: 4500000,
        description: 'Direct costs',
      },
      {
        id: '5-2',
        accountCode: '5200',
        accountName: 'Operating Expenses',
        accountNameTh: 'ค่าใช้จ่ายในการดำเนินงาน',
        accountType: 'expense',
        parentId: '5',
        level: 1,
        isActive: true,
        balance: 2300000,
        description: 'Operational expenses',
        children: [
          {
            id: '5-2-1',
            accountCode: '5210',
            accountName: 'Salary & Wages',
            accountNameTh: 'เงินเดือนและค่าจ้าง',
            accountType: 'expense',
            parentId: '5-2',
            level: 2,
            isActive: true,
            balance: 1500000,
            description: 'Employee compensation',
          },
          {
            id: '5-2-2',
            accountCode: '5220',
            accountName: 'Utilities',
            accountNameTh: 'ค่าสาธารณูปโภค',
            accountType: 'expense',
            parentId: '5-2',
            level: 2,
            isActive: true,
            balance: 300000,
            description: 'Utility bills',
          },
        ],
      },
    ],
  },
];

const accountTypeOptions = [
  { value: '', label: 'All Types' },
  { value: 'asset', label: 'Asset' },
  { value: 'liability', label: 'Liability' },
  { value: 'equity', label: 'Equity' },
  { value: 'revenue', label: 'Revenue' },
  { value: 'expense', label: 'Expense' },
];

const getAccountTypeIcon = (type: string) => {
  switch (type) {
    case 'asset':
      return <Building2 className="w-4 h-4" />;
    case 'liability':
      return <Wallet className="w-4 h-4" />;
    case 'equity':
      return <DollarSign className="w-4 h-4" />;
    case 'revenue':
      return <TrendingUp className="w-4 h-4" />;
    case 'expense':
      return <TrendingDown className="w-4 h-4" />;
    default:
      return <FileText className="w-4 h-4" />;
  }
};

const getAccountTypeColor = (type: string) => {
  switch (type) {
    case 'asset':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    case 'liability':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    case 'equity':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
    case 'revenue':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'expense':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  }
};

export const ChartOfAccountsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [accountTypeFilter, setAccountTypeFilter] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['1', '2', '3', '4', '5']));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedIds(newExpanded);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === 'th' ? 'th-TH' : 'en-US', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const filterAccounts = (accounts: Account[]): Account[] => {
    return accounts
      .filter((account) => {
        const matchesSearch =
          account.accountCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          account.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          account.accountNameTh.includes(searchTerm);
        const matchesType = !accountTypeFilter || account.accountType === accountTypeFilter;
        return matchesSearch && matchesType;
      })
      .map((account) => ({
        ...account,
        children: account.children ? filterAccounts(account.children) : undefined,
      }));
  };

  const renderAccountRow = (account: Account, depth = 0): React.ReactNode => {
    const hasChildren = account.children && account.children.length > 0;
    const isExpanded = expandedIds.has(account.id);

    return (
      <React.Fragment key={account.id}>
        <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
          <td className="px-4 py-3">
            <div className="flex items-center" style={{ paddingLeft: `${depth * 24}px` }}>
              {hasChildren ? (
                <button
                  onClick={() => toggleExpand(account.id)}
                  className="mr-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              ) : (
                <span className="w-6 mr-2" />
              )}
              {hasChildren ? (
                <Folder className="w-4 h-4 mr-2 text-yellow-500" />
              ) : (
                <FileText className="w-4 h-4 mr-2 text-gray-400" />
              )}
              <span className="font-mono text-sm font-medium">{account.accountCode}</span>
            </div>
          </td>
          <td className="px-4 py-3">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                {i18n.language === 'th' ? account.accountNameTh : account.accountName}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {i18n.language === 'th' ? account.accountName : account.accountNameTh}
              </div>
            </div>
          </td>
          <td className="px-4 py-3">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize',
                getAccountTypeColor(account.accountType)
              )}
            >
              {getAccountTypeIcon(account.accountType)}
              {account.accountType}
            </span>
          </td>
          <td className="px-4 py-3 text-right font-mono">
            <span
              className={cn(
                'font-medium',
                account.accountType === 'expense' || account.accountType === 'liability'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-gray-900 dark:text-white'
              )}
            >
              {formatCurrency(account.balance)}
            </span>
          </td>
          <td className="px-4 py-3">
            <span
              className={cn(
                'px-2 py-1 text-xs font-medium rounded-full',
                account.isActive
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
              )}
            >
              {account.isActive ? 'Active' : 'Inactive'}
            </span>
          </td>
          <td className="px-4 py-3">
            <div className="relative">
              <button
                onClick={() => setActionMenuOpen(actionMenuOpen === account.id ? null : account.id)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {actionMenuOpen === account.id && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                  <button
                    onClick={() => {
                      setSelectedAccount(account);
                      setActionMenuOpen(null);
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                  <button
                    onClick={() => {
                      setSelectedAccount(account);
                      setIsModalOpen(true);
                      setActionMenuOpen(null);
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => setActionMenuOpen(null)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </td>
        </tr>
        {hasChildren && isExpanded && account.children!.map((child) => renderAccountRow(child, depth + 1))}
      </React.Fragment>
    );
  };

  const filteredAccounts = filterAccounts(mockAccounts);

  // Calculate totals
  const totalAssets = mockAccounts.find((a) => a.accountCode === '1000')?.balance || 0;
  const totalLiabilities = mockAccounts.find((a) => a.accountCode === '2000')?.balance || 0;
  const totalEquity = mockAccounts.find((a) => a.accountCode === '3000')?.balance || 0;
  const totalRevenue = mockAccounts.find((a) => a.accountCode === '4000')?.balance || 0;
  const totalExpense = mockAccounts.find((a) => a.accountCode === '5000')?.balance || 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Chart of Accounts
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your company's account structure
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Import
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button
            onClick={() => {
              setSelectedAccount(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Account
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Assets</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalAssets)}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <Wallet className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Liabilities</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalLiabilities)}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <DollarSign className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Equity</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalEquity)}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalRevenue)}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <TrendingDown className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Expenses</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalExpense)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by account code or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select
            value={accountTypeFilter}
            onChange={(e) => setAccountTypeFilter(e.target.value)}
            className="w-full sm:w-48"
          >
            {accountTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setExpandedIds(new Set(['1', '2', '3', '4', '5']))}
            >
              Expand All
            </Button>
            <Button variant="outline" onClick={() => setExpandedIds(new Set())}>
              Collapse All
            </Button>
          </div>
        </div>
      </Card>

      {/* Accounts Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Account Code
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Account Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Balance
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredAccounts.map((account) => renderAccountRow(account))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add/Edit Account Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedAccount(null);
        }}
        title={selectedAccount ? 'Edit Account' : 'Add New Account'}
      >
        <form className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Account Code *
              </label>
              <Input
                placeholder="e.g., 1110"
                defaultValue={selectedAccount?.accountCode}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Account Type *
              </label>
              <Select defaultValue={selectedAccount?.accountType || ''}>
                <option value="">Select type</option>
                <option value="asset">Asset</option>
                <option value="liability">Liability</option>
                <option value="equity">Equity</option>
                <option value="revenue">Revenue</option>
                <option value="expense">Expense</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Account Name (English) *
            </label>
            <Input
              placeholder="Enter account name in English"
              defaultValue={selectedAccount?.accountName}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Account Name (Thai) *
            </label>
            <Input
              placeholder="กรอกชื่อบัญชีภาษาไทย"
              defaultValue={selectedAccount?.accountNameTh}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Parent Account
            </label>
            <Select defaultValue={selectedAccount?.parentId || ''}>
              <option value="">No parent (Top level)</option>
              <option value="1">1000 - Assets</option>
              <option value="1-1">1100 - Current Assets</option>
              <option value="1-2">1200 - Non-Current Assets</option>
              <option value="2">2000 - Liabilities</option>
              <option value="3">3000 - Equity</option>
              <option value="4">4000 - Revenue</option>
              <option value="5">5000 - Expenses</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <Input
              placeholder="Enter description"
              defaultValue={selectedAccount?.description}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              defaultChecked={selectedAccount?.isActive ?? true}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="isActive" className="text-sm text-gray-700 dark:text-gray-300">
              Active Account
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsModalOpen(false);
                setSelectedAccount(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {selectedAccount ? 'Update Account' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ChartOfAccountsPage;
