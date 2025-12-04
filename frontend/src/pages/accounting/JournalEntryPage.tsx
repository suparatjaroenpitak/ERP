import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Plus,
  Download,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Copy,
  Send,
  ArrowUpDown,
  Calendar,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { cn, formatCurrency, formatDate } from '../../lib/utils';

interface JournalLine {
  id: string;
  accountCode: string;
  accountName: string;
  description: string;
  debit: number;
  credit: number;
}

interface JournalEntry {
  id: string;
  entryNumber: string;
  date: string;
  referenceNo: string;
  type: 'general' | 'adjusting' | 'closing' | 'reversing';
  status: 'draft' | 'pending' | 'approved' | 'posted' | 'rejected';
  description: string;
  totalDebit: number;
  totalCredit: number;
  lines: JournalLine[];
  createdBy: string;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

const mockJournalEntries: JournalEntry[] = [
  {
    id: '1',
    entryNumber: 'JE-2024-0001',
    date: '2024-01-15',
    referenceNo: 'INV-2024-0125',
    type: 'general',
    status: 'posted',
    description: 'Sales revenue recognition - Invoice INV-2024-0125',
    totalDebit: 125000,
    totalCredit: 125000,
    lines: [
      { id: '1-1', accountCode: '1120', accountName: 'Accounts Receivable', description: 'Customer A/R', debit: 125000, credit: 0 },
      { id: '1-2', accountCode: '4100', accountName: 'Sales Revenue', description: 'Product sales', debit: 0, credit: 116822.43 },
      { id: '1-3', accountCode: '2120', accountName: 'VAT Payable', description: 'Output VAT 7%', debit: 0, credit: 8177.57 },
    ],
    createdBy: 'John Doe',
    createdAt: '2024-01-15T09:30:00',
    approvedBy: 'Jane Smith',
    approvedAt: '2024-01-15T14:00:00',
  },
  {
    id: '2',
    entryNumber: 'JE-2024-0002',
    date: '2024-01-16',
    referenceNo: 'PO-2024-0089',
    type: 'general',
    status: 'posted',
    description: 'Inventory purchase - PO-2024-0089',
    totalDebit: 85000,
    totalCredit: 85000,
    lines: [
      { id: '2-1', accountCode: '1130', accountName: 'Inventory', description: 'Raw materials', debit: 79439.25, credit: 0 },
      { id: '2-2', accountCode: '1140', accountName: 'Input VAT', description: 'Input VAT 7%', debit: 5560.75, credit: 0 },
      { id: '2-3', accountCode: '2110', accountName: 'Accounts Payable', description: 'Supplier payable', debit: 0, credit: 85000 },
    ],
    createdBy: 'John Doe',
    createdAt: '2024-01-16T10:00:00',
    approvedBy: 'Jane Smith',
    approvedAt: '2024-01-16T15:30:00',
  },
  {
    id: '3',
    entryNumber: 'JE-2024-0003',
    date: '2024-01-20',
    referenceNo: 'PAY-2024-0045',
    type: 'general',
    status: 'approved',
    description: 'Supplier payment - Supplier ABC Co.,Ltd.',
    totalDebit: 85000,
    totalCredit: 85000,
    lines: [
      { id: '3-1', accountCode: '2110', accountName: 'Accounts Payable', description: 'Settlement', debit: 85000, credit: 0 },
      { id: '3-2', accountCode: '1110', accountName: 'Cash and Bank', description: 'Bank transfer', debit: 0, credit: 85000 },
    ],
    createdBy: 'Mary Johnson',
    createdAt: '2024-01-20T11:00:00',
    approvedBy: 'Jane Smith',
    approvedAt: '2024-01-20T16:00:00',
  },
  {
    id: '4',
    entryNumber: 'JE-2024-0004',
    date: '2024-01-25',
    referenceNo: 'EXP-2024-0012',
    type: 'general',
    status: 'pending',
    description: 'Monthly utility expenses',
    totalDebit: 45000,
    totalCredit: 45000,
    lines: [
      { id: '4-1', accountCode: '5220', accountName: 'Utilities', description: 'Electricity', debit: 25000, credit: 0 },
      { id: '4-2', accountCode: '5220', accountName: 'Utilities', description: 'Water', debit: 8000, credit: 0 },
      { id: '4-3', accountCode: '5220', accountName: 'Utilities', description: 'Internet', debit: 12000, credit: 0 },
      { id: '4-4', accountCode: '1110', accountName: 'Cash and Bank', description: 'Payment', debit: 0, credit: 45000 },
    ],
    createdBy: 'Mary Johnson',
    createdAt: '2024-01-25T14:00:00',
  },
  {
    id: '5',
    entryNumber: 'JE-2024-0005',
    date: '2024-01-28',
    referenceNo: 'SAL-2024-0001',
    type: 'general',
    status: 'draft',
    description: 'Monthly salary accrual - January 2024',
    totalDebit: 350000,
    totalCredit: 350000,
    lines: [
      { id: '5-1', accountCode: '5210', accountName: 'Salary & Wages', description: 'Employee salaries', debit: 350000, credit: 0 },
      { id: '5-2', accountCode: '2130', accountName: 'Accrued Expenses', description: 'Salary payable', debit: 0, credit: 350000 },
    ],
    createdBy: 'John Doe',
    createdAt: '2024-01-28T16:00:00',
  },
  {
    id: '6',
    entryNumber: 'JE-2024-0006',
    date: '2024-01-31',
    referenceNo: 'ADJ-2024-0001',
    type: 'adjusting',
    status: 'draft',
    description: 'Depreciation expense - January 2024',
    totalDebit: 28000,
    totalCredit: 28000,
    lines: [
      { id: '6-1', accountCode: '5230', accountName: 'Depreciation Expense', description: 'Monthly depreciation', debit: 28000, credit: 0 },
      { id: '6-2', accountCode: '1215', accountName: 'Accumulated Depreciation', description: 'Acc. Depreciation', debit: 0, credit: 28000 },
    ],
    createdBy: 'John Doe',
    createdAt: '2024-01-31T17:00:00',
  },
  {
    id: '7',
    entryNumber: 'JE-2024-0007',
    date: '2024-01-31',
    referenceNo: 'REV-2024-0001',
    type: 'reversing',
    status: 'rejected',
    description: 'Reversal of incorrect entry',
    totalDebit: 15000,
    totalCredit: 15000,
    lines: [
      { id: '7-1', accountCode: '5220', accountName: 'Utilities', description: 'Reversal', debit: 0, credit: 15000 },
      { id: '7-2', accountCode: '1110', accountName: 'Cash and Bank', description: 'Reversal', debit: 15000, credit: 0 },
    ],
    createdBy: 'Mary Johnson',
    createdAt: '2024-01-31T09:00:00',
  },
];

const statusConfig: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  draft: {
    label: 'Draft',
    icon: FileText,
    className: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  },
  pending: {
    label: 'Pending Approval',
    icon: Clock,
    className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  },
  approved: {
    label: 'Approved',
    icon: CheckCircle,
    className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  },
  posted: {
    label: 'Posted',
    icon: CheckCircle,
    className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  },
};

const typeConfig: Record<string, { label: string; className: string }> = {
  general: { label: 'General', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
  adjusting: { label: 'Adjusting', className: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' },
  closing: { label: 'Closing', className: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' },
  reversing: { label: 'Reversing', className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
};

export const JournalEntryPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);
  const [journalLines, setJournalLines] = useState<JournalLine[]>([
    { id: '1', accountCode: '', accountName: '', description: '', debit: 0, credit: 0 },
    { id: '2', accountCode: '', accountName: '', description: '', debit: 0, credit: 0 },
  ]);

  const filteredEntries = mockJournalEntries.filter((entry) => {
    const matchesSearch =
      entry.entryNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.referenceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || entry.status === statusFilter;
    const matchesType = !typeFilter || entry.type === typeFilter;
    const matchesDateFrom = !dateFrom || entry.date >= dateFrom;
    const matchesDateTo = !dateTo || entry.date <= dateTo;
    return matchesSearch && matchesStatus && matchesType && matchesDateFrom && matchesDateTo;
  });

  const addJournalLine = () => {
    setJournalLines([
      ...journalLines,
      { id: String(journalLines.length + 1), accountCode: '', accountName: '', description: '', debit: 0, credit: 0 },
    ]);
  };

  const removeJournalLine = (id: string) => {
    if (journalLines.length > 2) {
      setJournalLines(journalLines.filter((line) => line.id !== id));
    }
  };

  const totalDebit = journalLines.reduce((sum, line) => sum + (line.debit || 0), 0);
  const totalCredit = journalLines.reduce((sum, line) => sum + (line.credit || 0), 0);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;

  const handleViewDetail = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setIsDetailModalOpen(true);
    setActionMenuOpen(null);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Journal Entries
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Record and manage accounting journal entries
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button
            onClick={() => {
              setSelectedEntry(null);
              setJournalLines([
                { id: '1', accountCode: '', accountName: '', description: '', debit: 0, credit: 0 },
                { id: '2', accountCode: '', accountName: '', description: '', debit: 0, credit: 0 },
              ]);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Entry
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Entries</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {mockJournalEntries.length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Draft</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {mockJournalEntries.filter((e) => e.status === 'draft').length}
              </p>
            </div>
            <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
              <FileText className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Approval</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {mockJournalEntries.filter((e) => e.status === 'pending').length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Posted</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {mockJournalEntries.filter((e) => e.status === 'posted').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search entries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="posted">Posted</option>
            <option value="rejected">Rejected</option>
          </Select>
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="general">General</option>
            <option value="adjusting">Adjusting</option>
            <option value="closing">Closing</option>
            <option value="reversing">Reversing</option>
          </Select>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            placeholder="From Date"
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            placeholder="To Date"
          />
        </div>
      </Card>

      {/* Journal Entries Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Entry No.
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Reference
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <div className="flex items-center justify-end gap-1">
                    <ArrowUpDown className="w-3 h-3" />
                    Amount
                  </div>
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
              {filteredEntries.map((entry) => {
                const status = statusConfig[entry.status];
                const type = typeConfig[entry.type];
                const StatusIcon = status.icon;

                return (
                  <tr
                    key={entry.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono font-medium text-primary-600 dark:text-primary-400">
                        {entry.entryNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {formatDate(entry.date)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      {entry.referenceNo}
                    </td>
                    <td className="px-4 py-3">
                      <div className="max-w-xs truncate text-gray-900 dark:text-white">
                        {entry.description}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {entry.lines.length} line items
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'px-2 py-1 text-xs font-medium rounded-full',
                          type.className
                        )}
                      >
                        {type.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-mono font-medium text-gray-900 dark:text-white">
                        {formatCurrency(entry.totalDebit)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                          status.className
                        )}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <button
                          onClick={() =>
                            setActionMenuOpen(actionMenuOpen === entry.id ? null : entry.id)
                          }
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {actionMenuOpen === entry.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                            <button
                              onClick={() => handleViewDetail(entry)}
                              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <Eye className="w-4 h-4" />
                              View Details
                            </button>
                            {(entry.status === 'draft' || entry.status === 'rejected') && (
                              <button
                                onClick={() => setActionMenuOpen(null)}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <Edit className="w-4 h-4" />
                                Edit
                              </button>
                            )}
                            {entry.status === 'draft' && (
                              <button
                                onClick={() => setActionMenuOpen(null)}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <Send className="w-4 h-4" />
                                Submit for Approval
                              </button>
                            )}
                            <button
                              onClick={() => setActionMenuOpen(null)}
                              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <Copy className="w-4 h-4" />
                              Duplicate
                            </button>
                            {entry.status === 'draft' && (
                              <button
                                onClick={() => setActionMenuOpen(null)}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing {filteredEntries.length} of {mockJournalEntries.length} entries
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm">
              Next
            </Button>
          </div>
        </div>
      </Card>

      {/* Create/Edit Journal Entry Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Journal Entry"
        size="xl"
      >
        <form className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Entry Date *
              </label>
              <Input type="date" required defaultValue={new Date().toISOString().split('T')[0]} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Reference No.
              </label>
              <Input placeholder="e.g., INV-2024-0001" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Entry Type *
              </label>
              <Select required>
                <option value="general">General Entry</option>
                <option value="adjusting">Adjusting Entry</option>
                <option value="closing">Closing Entry</option>
                <option value="reversing">Reversing Entry</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description *
            </label>
            <Textarea placeholder="Enter journal entry description" rows={2} required />
          </div>

          {/* Journal Lines */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Journal Lines *
              </label>
              <Button type="button" variant="outline" size="sm" onClick={addJournalLine}>
                <Plus className="w-4 h-4 mr-1" />
                Add Line
              </Button>
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Account
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Description
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase w-32">
                      Debit
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase w-32">
                      Credit
                    </th>
                    <th className="px-3 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {journalLines.map((line, index) => (
                    <tr key={line.id}>
                      <td className="px-3 py-2">
                        <Select className="text-sm">
                          <option value="">Select account...</option>
                          <option value="1110">1110 - Cash and Bank</option>
                          <option value="1120">1120 - Accounts Receivable</option>
                          <option value="1130">1130 - Inventory</option>
                          <option value="2110">2110 - Accounts Payable</option>
                          <option value="2120">2120 - VAT Payable</option>
                          <option value="4100">4100 - Sales Revenue</option>
                          <option value="5100">5100 - Cost of Goods Sold</option>
                          <option value="5210">5210 - Salary & Wages</option>
                          <option value="5220">5220 - Utilities</option>
                        </Select>
                      </td>
                      <td className="px-3 py-2">
                        <Input placeholder="Description" className="text-sm" />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          type="number"
                          placeholder="0.00"
                          className="text-sm text-right"
                          min="0"
                          step="0.01"
                          onChange={(e) => {
                            const newLines = [...journalLines];
                            newLines[index].debit = parseFloat(e.target.value) || 0;
                            setJournalLines(newLines);
                          }}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          type="number"
                          placeholder="0.00"
                          className="text-sm text-right"
                          min="0"
                          step="0.01"
                          onChange={(e) => {
                            const newLines = [...journalLines];
                            newLines[index].credit = parseFloat(e.target.value) || 0;
                            setJournalLines(newLines);
                          }}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => removeJournalLine(line.id)}
                          className="p-1 text-gray-400 hover:text-red-500"
                          disabled={journalLines.length <= 2}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <td colSpan={2} className="px-3 py-2 text-right font-medium">
                      Total:
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-bold">
                      {formatCurrency(totalDebit)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-bold">
                      {formatCurrency(totalCredit)}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div className="mt-2 flex items-center gap-2">
              {isBalanced ? (
                <span className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  Entry is balanced
                </span>
              ) : totalDebit > 0 || totalCredit > 0 ? (
                <span className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                  <XCircle className="w-4 h-4" />
                  Difference: {formatCurrency(Math.abs(totalDebit - totalCredit))}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="outline">
              Save as Draft
            </Button>
            <Button type="submit" disabled={!isBalanced}>
              Submit for Approval
            </Button>
          </div>
        </form>
      </Modal>

      {/* Detail View Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedEntry(null);
        }}
        title={`Journal Entry - ${selectedEntry?.entryNumber}`}
        size="xl"
      >
        {selectedEntry && (
          <div className="space-y-6">
            {/* Header Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Entry Number</p>
                <p className="font-mono font-medium">{selectedEntry.entryNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
                <p className="font-medium">{formatDate(selectedEntry.date)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Reference</p>
                <p className="font-medium">{selectedEntry.referenceNo}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                    statusConfig[selectedEntry.status].className
                  )}
                >
                  {React.createElement(statusConfig[selectedEntry.status].icon, {
                    className: 'w-3.5 h-3.5',
                  })}
                  {statusConfig[selectedEntry.status].label}
                </span>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Description</p>
              <p className="font-medium">{selectedEntry.description}</p>
            </div>

            {/* Journal Lines */}
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Journal Lines
              </p>
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Account
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Description
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Debit
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Credit
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {selectedEntry.lines.map((line) => (
                      <tr key={line.id}>
                        <td className="px-4 py-2">
                          <span className="font-mono text-sm">{line.accountCode}</span>
                          <span className="ml-2 text-gray-600 dark:text-gray-400">
                            {line.accountName}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                          {line.description}
                        </td>
                        <td className="px-4 py-2 text-right font-mono">
                          {line.debit > 0 ? formatCurrency(line.debit) : '-'}
                        </td>
                        <td className="px-4 py-2 text-right font-mono">
                          {line.credit > 0 ? formatCurrency(line.credit) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <td colSpan={2} className="px-4 py-2 text-right font-medium">
                        Total:
                      </td>
                      <td className="px-4 py-2 text-right font-mono font-bold">
                        {formatCurrency(selectedEntry.totalDebit)}
                      </td>
                      <td className="px-4 py-2 text-right font-mono font-bold">
                        {formatCurrency(selectedEntry.totalCredit)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Audit Info */}
            <div className="border-t pt-4 text-sm text-gray-500 dark:text-gray-400">
              <p>
                Created by <span className="font-medium">{selectedEntry.createdBy}</span> on{' '}
                {new Date(selectedEntry.createdAt).toLocaleString()}
              </p>
              {selectedEntry.approvedBy && (
                <p>
                  Approved by <span className="font-medium">{selectedEntry.approvedBy}</span> on{' '}
                  {new Date(selectedEntry.approvedAt!).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                Close
              </Button>
              {selectedEntry.status === 'pending' && (
                <>
                  <Button variant="outline" className="text-red-600 border-red-600">
                    Reject
                  </Button>
                  <Button>Approve</Button>
                </>
              )}
              {selectedEntry.status === 'approved' && <Button>Post Entry</Button>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default JournalEntryPage;
