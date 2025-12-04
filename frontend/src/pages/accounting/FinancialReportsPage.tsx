import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Download,
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Building2,
  Wallet,
  BarChart3,
  PieChart,
  Filter,
  Printer,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Card } from '../../components/ui/Card';
import { cn, formatCurrency } from '../../lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

// Mock data for Income Statement
const incomeStatementData = {
  revenue: [
    { account: '4100', name: 'Sales Revenue', amount: 8000000 },
    { account: '4200', name: 'Service Revenue', amount: 350000 },
    { account: '4300', name: 'Other Income', amount: 150000 },
  ],
  expenses: [
    { account: '5100', name: 'Cost of Goods Sold', amount: 4500000 },
    { account: '5210', name: 'Salary & Wages', amount: 1500000 },
    { account: '5220', name: 'Utilities', amount: 300000 },
    { account: '5230', name: 'Depreciation', amount: 280000 },
    { account: '5240', name: 'Rent Expense', amount: 350000 },
    { account: '5250', name: 'Marketing Expense', amount: 200000 },
    { account: '5260', name: 'Office Supplies', amount: 50000 },
  ],
};

// Mock data for Balance Sheet
const balanceSheetData = {
  assets: {
    current: [
      { account: '1110', name: 'Cash and Cash Equivalents', amount: 850000 },
      { account: '1120', name: 'Accounts Receivable', amount: 1200000 },
      { account: '1130', name: 'Inventory', amount: 450000 },
      { account: '1140', name: 'Prepaid Expenses', amount: 120000 },
    ],
    nonCurrent: [
      { account: '1210', name: 'Property, Plant & Equipment', amount: 2800000 },
      { account: '1215', name: 'Less: Accumulated Depreciation', amount: -560000 },
      { account: '1220', name: 'Intangible Assets', amount: 150000 },
    ],
  },
  liabilities: {
    current: [
      { account: '2110', name: 'Accounts Payable', amount: 650000 },
      { account: '2120', name: 'VAT Payable', amount: 85000 },
      { account: '2130', name: 'Accrued Expenses', amount: 120000 },
    ],
    nonCurrent: [
      { account: '2210', name: 'Long-term Loans', amount: 1000000 },
    ],
  },
  equity: [
    { account: '3100', name: 'Share Capital', amount: 2000000 },
    { account: '3200', name: 'Retained Earnings', amount: 1155000 },
  ],
};

// Monthly Revenue vs Expenses Chart Data
const monthlyComparisonData = [
  { month: 'Jan', revenue: 680000, expenses: 520000 },
  { month: 'Feb', revenue: 720000, expenses: 540000 },
  { month: 'Mar', revenue: 750000, expenses: 580000 },
  { month: 'Apr', revenue: 690000, expenses: 510000 },
  { month: 'May', revenue: 800000, expenses: 620000 },
  { month: 'Jun', revenue: 850000, expenses: 650000 },
  { month: 'Jul', revenue: 780000, expenses: 590000 },
  { month: 'Aug', revenue: 820000, expenses: 610000 },
  { month: 'Sep', revenue: 900000, expenses: 680000 },
  { month: 'Oct', revenue: 870000, expenses: 660000 },
  { month: 'Nov', revenue: 920000, expenses: 700000 },
  { month: 'Dec', revenue: 720000, expenses: 520000 },
];

// Expense Breakdown
const expenseBreakdownData = [
  { name: 'COGS', value: 4500000, color: '#3B82F6' },
  { name: 'Salaries', value: 1500000, color: '#10B981' },
  { name: 'Rent', value: 350000, color: '#F59E0B' },
  { name: 'Utilities', value: 300000, color: '#EF4444' },
  { name: 'Depreciation', value: 280000, color: '#8B5CF6' },
  { name: 'Other', value: 250000, color: '#6B7280' },
];

// Cash Flow Data
const cashFlowData = [
  { month: 'Jan', operating: 160000, investing: -50000, financing: -20000 },
  { month: 'Feb', operating: 180000, investing: -30000, financing: -20000 },
  { month: 'Mar', operating: 170000, investing: -100000, financing: 0 },
  { month: 'Apr', operating: 180000, investing: -20000, financing: -20000 },
  { month: 'May', operating: 180000, investing: -40000, financing: -20000 },
  { month: 'Jun', operating: 200000, investing: -60000, financing: -20000 },
];

const reportTypes = [
  { id: 'income-statement', name: 'Income Statement', icon: TrendingUp },
  { id: 'balance-sheet', name: 'Balance Sheet', icon: Building2 },
  { id: 'cash-flow', name: 'Cash Flow Statement', icon: Wallet },
  { id: 'trial-balance', name: 'Trial Balance', icon: BarChart3 },
];

export const FinancialReportsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [selectedReport, setSelectedReport] = useState('income-statement');
  const [periodType, setPeriodType] = useState('monthly');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');

  // Calculate totals for Income Statement
  const totalRevenue = incomeStatementData.revenue.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = incomeStatementData.expenses.reduce((sum, item) => sum + item.amount, 0);
  const netIncome = totalRevenue - totalExpenses;

  // Calculate totals for Balance Sheet
  const totalCurrentAssets = balanceSheetData.assets.current.reduce((sum, item) => sum + item.amount, 0);
  const totalNonCurrentAssets = balanceSheetData.assets.nonCurrent.reduce((sum, item) => sum + item.amount, 0);
  const totalAssets = totalCurrentAssets + totalNonCurrentAssets;

  const totalCurrentLiabilities = balanceSheetData.liabilities.current.reduce((sum, item) => sum + item.amount, 0);
  const totalNonCurrentLiabilities = balanceSheetData.liabilities.nonCurrent.reduce((sum, item) => sum + item.amount, 0);
  const totalLiabilities = totalCurrentLiabilities + totalNonCurrentLiabilities;

  const totalEquity = balanceSheetData.equity.reduce((sum, item) => sum + item.amount, 0);

  const renderIncomeStatement = () => (
    <div className="space-y-6">
      {/* Revenue Section */}
      <Card className="overflow-hidden">
        <div className="bg-green-50 dark:bg-green-900/20 px-6 py-4 border-b border-green-200 dark:border-green-800">
          <h3 className="text-lg font-semibold text-green-800 dark:text-green-400 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Revenue
          </h3>
        </div>
        <div className="p-0">
          <table className="w-full">
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {incomeStatementData.revenue.map((item) => (
                <tr key={item.account} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-3 font-mono text-sm text-gray-500">{item.account}</td>
                  <td className="px-6 py-3">{item.name}</td>
                  <td className="px-6 py-3 text-right font-mono font-medium text-green-600 dark:text-green-400">
                    {formatCurrency(item.amount)}
                  </td>
                </tr>
              ))}
              <tr className="bg-green-50 dark:bg-green-900/20 font-bold">
                <td className="px-6 py-3"></td>
                <td className="px-6 py-3">Total Revenue</td>
                <td className="px-6 py-3 text-right font-mono text-green-700 dark:text-green-300">
                  {formatCurrency(totalRevenue)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Expenses Section */}
      <Card className="overflow-hidden">
        <div className="bg-red-50 dark:bg-red-900/20 px-6 py-4 border-b border-red-200 dark:border-red-800">
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-400 flex items-center gap-2">
            <TrendingDown className="w-5 h-5" />
            Expenses
          </h3>
        </div>
        <div className="p-0">
          <table className="w-full">
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {incomeStatementData.expenses.map((item) => (
                <tr key={item.account} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-3 font-mono text-sm text-gray-500">{item.account}</td>
                  <td className="px-6 py-3">{item.name}</td>
                  <td className="px-6 py-3 text-right font-mono font-medium text-red-600 dark:text-red-400">
                    ({formatCurrency(item.amount)})
                  </td>
                </tr>
              ))}
              <tr className="bg-red-50 dark:bg-red-900/20 font-bold">
                <td className="px-6 py-3"></td>
                <td className="px-6 py-3">Total Expenses</td>
                <td className="px-6 py-3 text-right font-mono text-red-700 dark:text-red-300">
                  ({formatCurrency(totalExpenses)})
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Net Income */}
      <Card className={cn(
        'p-6',
        netIncome >= 0
          ? 'bg-gradient-to-r from-green-500 to-emerald-600'
          : 'bg-gradient-to-r from-red-500 to-rose-600'
      )}>
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <DollarSign className="w-10 h-10" />
            <div>
              <p className="text-lg opacity-90">Net {netIncome >= 0 ? 'Income' : 'Loss'}</p>
              <p className="text-3xl font-bold">{formatCurrency(Math.abs(netIncome))}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-90">Profit Margin</p>
            <p className="text-2xl font-bold">{((netIncome / totalRevenue) * 100).toFixed(1)}%</p>
          </div>
        </div>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Monthly Revenue vs Expenses</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyComparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="#10B981" />
                <Bar dataKey="expenses" name="Expenses" fill="#EF4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Expense Breakdown</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={expenseBreakdownData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {expenseBreakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderBalanceSheet = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assets */}
        <Card className="overflow-hidden">
          <div className="bg-blue-50 dark:bg-blue-900/20 px-6 py-4 border-b border-blue-200 dark:border-blue-800">
            <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-400 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Assets
            </h3>
          </div>
          <div className="p-0">
            <table className="w-full">
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr className="bg-gray-50 dark:bg-gray-800">
                  <td colSpan={3} className="px-6 py-2 font-semibold text-gray-700 dark:text-gray-300">
                    Current Assets
                  </td>
                </tr>
                {balanceSheetData.assets.current.map((item) => (
                  <tr key={item.account} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-2 pl-10 font-mono text-sm text-gray-500">{item.account}</td>
                    <td className="px-6 py-2">{item.name}</td>
                    <td className="px-6 py-2 text-right font-mono">{formatCurrency(item.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-blue-50 dark:bg-blue-900/10">
                  <td colSpan={2} className="px-6 py-2 pl-10 font-medium">Total Current Assets</td>
                  <td className="px-6 py-2 text-right font-mono font-bold">{formatCurrency(totalCurrentAssets)}</td>
                </tr>
                <tr className="bg-gray-50 dark:bg-gray-800">
                  <td colSpan={3} className="px-6 py-2 font-semibold text-gray-700 dark:text-gray-300">
                    Non-Current Assets
                  </td>
                </tr>
                {balanceSheetData.assets.nonCurrent.map((item) => (
                  <tr key={item.account} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-2 pl-10 font-mono text-sm text-gray-500">{item.account}</td>
                    <td className="px-6 py-2">{item.name}</td>
                    <td className={cn(
                      'px-6 py-2 text-right font-mono',
                      item.amount < 0 ? 'text-red-600' : ''
                    )}>
                      {item.amount < 0 ? `(${formatCurrency(Math.abs(item.amount))})` : formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-blue-50 dark:bg-blue-900/10">
                  <td colSpan={2} className="px-6 py-2 pl-10 font-medium">Total Non-Current Assets</td>
                  <td className="px-6 py-2 text-right font-mono font-bold">{formatCurrency(totalNonCurrentAssets)}</td>
                </tr>
                <tr className="bg-blue-100 dark:bg-blue-900/30 font-bold">
                  <td colSpan={2} className="px-6 py-3">TOTAL ASSETS</td>
                  <td className="px-6 py-3 text-right font-mono text-blue-700 dark:text-blue-300">
                    {formatCurrency(totalAssets)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>

        {/* Liabilities & Equity */}
        <Card className="overflow-hidden">
          <div className="bg-red-50 dark:bg-red-900/20 px-6 py-4 border-b border-red-200 dark:border-red-800">
            <h3 className="text-lg font-semibold text-red-800 dark:text-red-400 flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              Liabilities & Equity
            </h3>
          </div>
          <div className="p-0">
            <table className="w-full">
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr className="bg-gray-50 dark:bg-gray-800">
                  <td colSpan={3} className="px-6 py-2 font-semibold text-gray-700 dark:text-gray-300">
                    Current Liabilities
                  </td>
                </tr>
                {balanceSheetData.liabilities.current.map((item) => (
                  <tr key={item.account} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-2 pl-10 font-mono text-sm text-gray-500">{item.account}</td>
                    <td className="px-6 py-2">{item.name}</td>
                    <td className="px-6 py-2 text-right font-mono">{formatCurrency(item.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-red-50 dark:bg-red-900/10">
                  <td colSpan={2} className="px-6 py-2 pl-10 font-medium">Total Current Liabilities</td>
                  <td className="px-6 py-2 text-right font-mono font-bold">{formatCurrency(totalCurrentLiabilities)}</td>
                </tr>
                <tr className="bg-gray-50 dark:bg-gray-800">
                  <td colSpan={3} className="px-6 py-2 font-semibold text-gray-700 dark:text-gray-300">
                    Non-Current Liabilities
                  </td>
                </tr>
                {balanceSheetData.liabilities.nonCurrent.map((item) => (
                  <tr key={item.account} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-2 pl-10 font-mono text-sm text-gray-500">{item.account}</td>
                    <td className="px-6 py-2">{item.name}</td>
                    <td className="px-6 py-2 text-right font-mono">{formatCurrency(item.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-red-50 dark:bg-red-900/10">
                  <td colSpan={2} className="px-6 py-2 pl-10 font-medium">Total Non-Current Liabilities</td>
                  <td className="px-6 py-2 text-right font-mono font-bold">{formatCurrency(totalNonCurrentLiabilities)}</td>
                </tr>
                <tr className="bg-red-100 dark:bg-red-900/30 font-bold">
                  <td colSpan={2} className="px-6 py-2">TOTAL LIABILITIES</td>
                  <td className="px-6 py-2 text-right font-mono text-red-700 dark:text-red-300">
                    {formatCurrency(totalLiabilities)}
                  </td>
                </tr>
                <tr className="bg-gray-50 dark:bg-gray-800">
                  <td colSpan={3} className="px-6 py-2 font-semibold text-gray-700 dark:text-gray-300">
                    Shareholders' Equity
                  </td>
                </tr>
                {balanceSheetData.equity.map((item) => (
                  <tr key={item.account} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-2 pl-10 font-mono text-sm text-gray-500">{item.account}</td>
                    <td className="px-6 py-2">{item.name}</td>
                    <td className="px-6 py-2 text-right font-mono">{formatCurrency(item.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-purple-100 dark:bg-purple-900/30 font-bold">
                  <td colSpan={2} className="px-6 py-2">TOTAL EQUITY</td>
                  <td className="px-6 py-2 text-right font-mono text-purple-700 dark:text-purple-300">
                    {formatCurrency(totalEquity)}
                  </td>
                </tr>
                <tr className="bg-gray-200 dark:bg-gray-700 font-bold">
                  <td colSpan={2} className="px-6 py-3">TOTAL LIABILITIES & EQUITY</td>
                  <td className="px-6 py-3 text-right font-mono">
                    {formatCurrency(totalLiabilities + totalEquity)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Balance Check */}
      <Card className={cn(
        'p-6',
        totalAssets === (totalLiabilities + totalEquity)
          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
          : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {totalAssets === (totalLiabilities + totalEquity) ? (
              <>
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-green-800 dark:text-green-400">Balance Sheet is Balanced</p>
                  <p className="text-sm text-green-600 dark:text-green-500">Assets = Liabilities + Equity</p>
                </div>
              </>
            ) : (
              <>
                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                  <TrendingDown className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="font-semibold text-red-800 dark:text-red-400">Balance Sheet Mismatch</p>
                  <p className="text-sm text-red-600 dark:text-red-500">
                    Difference: {formatCurrency(Math.abs(totalAssets - (totalLiabilities + totalEquity)))}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  );

  const renderCashFlow = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Operating</p>
              <p className="text-lg font-bold text-green-600">+{formatCurrency(1070000)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Investing</p>
              <p className="text-lg font-bold text-red-600">-{formatCurrency(300000)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <Wallet className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Financing</p>
              <p className="text-lg font-bold text-orange-600">-{formatCurrency(100000)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm opacity-90">Net Cash Flow</p>
              <p className="text-lg font-bold">+{formatCurrency(670000)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Cash Flow Chart */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Cash Flow Trend (6 Months)</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Legend />
              <Line
                type="monotone"
                dataKey="operating"
                name="Operating"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="investing"
                name="Investing"
                stroke="#EF4444"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="financing"
                name="Financing"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Cash Flow Statement Table */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold">Cash Flow Statement Details</h3>
        </div>
        <div className="p-0">
          <table className="w-full">
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              <tr className="bg-green-50 dark:bg-green-900/20">
                <td colSpan={2} className="px-6 py-3 font-semibold text-green-800 dark:text-green-400">
                  Cash Flows from Operating Activities
                </td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 pl-10">Net Income</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(1320000)}</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 pl-10">Add: Depreciation</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(280000)}</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 pl-10">Increase in Accounts Receivable</td>
                <td className="px-6 py-2 text-right font-mono text-red-600">({formatCurrency(350000)})</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 pl-10">Increase in Inventory</td>
                <td className="px-6 py-2 text-right font-mono text-red-600">({formatCurrency(80000)})</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 pl-10">Decrease in Accounts Payable</td>
                <td className="px-6 py-2 text-right font-mono text-red-600">({formatCurrency(100000)})</td>
              </tr>
              <tr className="bg-green-100 dark:bg-green-900/30 font-bold">
                <td className="px-6 py-2">Net Cash from Operating</td>
                <td className="px-6 py-2 text-right font-mono text-green-700">{formatCurrency(1070000)}</td>
              </tr>

              <tr className="bg-red-50 dark:bg-red-900/20">
                <td colSpan={2} className="px-6 py-3 font-semibold text-red-800 dark:text-red-400">
                  Cash Flows from Investing Activities
                </td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 pl-10">Purchase of Equipment</td>
                <td className="px-6 py-2 text-right font-mono text-red-600">({formatCurrency(300000)})</td>
              </tr>
              <tr className="bg-red-100 dark:bg-red-900/30 font-bold">
                <td className="px-6 py-2">Net Cash from Investing</td>
                <td className="px-6 py-2 text-right font-mono text-red-700">({formatCurrency(300000)})</td>
              </tr>

              <tr className="bg-orange-50 dark:bg-orange-900/20">
                <td colSpan={2} className="px-6 py-3 font-semibold text-orange-800 dark:text-orange-400">
                  Cash Flows from Financing Activities
                </td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 pl-10">Loan Repayment</td>
                <td className="px-6 py-2 text-right font-mono text-red-600">({formatCurrency(100000)})</td>
              </tr>
              <tr className="bg-orange-100 dark:bg-orange-900/30 font-bold">
                <td className="px-6 py-2">Net Cash from Financing</td>
                <td className="px-6 py-2 text-right font-mono text-orange-700">({formatCurrency(100000)})</td>
              </tr>

              <tr className="bg-blue-100 dark:bg-blue-900/30 font-bold text-lg">
                <td className="px-6 py-3">Net Increase in Cash</td>
                <td className="px-6 py-3 text-right font-mono text-blue-700 dark:text-blue-300">{formatCurrency(670000)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );

  const renderTrialBalance = () => (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Trial Balance - As of December 31, 2024</h3>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>All accounts with balances</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account Name</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Debit</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Credit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {/* Assets */}
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">1110</td>
                <td className="px-6 py-2">Cash and Cash Equivalents</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(850000)}</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">1120</td>
                <td className="px-6 py-2">Accounts Receivable</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(1200000)}</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">1130</td>
                <td className="px-6 py-2">Inventory</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(450000)}</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">1210</td>
                <td className="px-6 py-2">Property, Plant & Equipment</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(2800000)}</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">1215</td>
                <td className="px-6 py-2">Accumulated Depreciation</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(560000)}</td>
              </tr>
              {/* Liabilities */}
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">2110</td>
                <td className="px-6 py-2">Accounts Payable</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(650000)}</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">2210</td>
                <td className="px-6 py-2">Long-term Loans</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(1000000)}</td>
              </tr>
              {/* Equity */}
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">3100</td>
                <td className="px-6 py-2">Share Capital</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(2000000)}</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">3200</td>
                <td className="px-6 py-2">Retained Earnings</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(1155000)}</td>
              </tr>
              {/* Revenue */}
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">4100</td>
                <td className="px-6 py-2">Sales Revenue</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(8000000)}</td>
              </tr>
              {/* Expenses */}
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">5100</td>
                <td className="px-6 py-2">Cost of Goods Sold</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(4500000)}</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">5210</td>
                <td className="px-6 py-2">Salary & Wages</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(1500000)}</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-2 font-mono">5220</td>
                <td className="px-6 py-2">Operating Expenses</td>
                <td className="px-6 py-2 text-right font-mono">{formatCurrency(865000)}</td>
                <td className="px-6 py-2 text-right font-mono">-</td>
              </tr>
            </tbody>
            <tfoot className="bg-gray-100 dark:bg-gray-800">
              <tr className="font-bold">
                <td colSpan={2} className="px-6 py-3 text-right">TOTAL</td>
                <td className="px-6 py-3 text-right font-mono">{formatCurrency(12165000)}</td>
                <td className="px-6 py-3 text-right font-mono">{formatCurrency(13365000)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Financial Reports
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            View and analyze financial statements
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Printer className="w-4 h-4" />
            Print
          </Button>
          <Button className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Report Type Selection */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {reportTypes.map((report) => {
              const Icon = report.icon;
              return (
                <Button
                  key={report.id}
                  variant={selectedReport === report.id ? 'primary' : 'outline'}
                  onClick={() => setSelectedReport(report.id)}
                  className="flex items-center gap-2"
                >
                  <Icon className="w-4 h-4" />
                  {report.name}
                </Button>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <Select
              value={periodType}
              onChange={(e) => setPeriodType(e.target.value)}
              className="w-32"
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </Select>
            <Select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-24"
            >
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
            </Select>
            {periodType === 'monthly' && (
              <Select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-32"
              >
                <option value="01">January</option>
                <option value="02">February</option>
                <option value="03">March</option>
                <option value="04">April</option>
                <option value="05">May</option>
                <option value="06">June</option>
                <option value="07">July</option>
                <option value="08">August</option>
                <option value="09">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </Select>
            )}
          </div>
        </div>
      </Card>

      {/* Report Content */}
      {selectedReport === 'income-statement' && renderIncomeStatement()}
      {selectedReport === 'balance-sheet' && renderBalanceSheet()}
      {selectedReport === 'cash-flow' && renderCashFlow()}
      {selectedReport === 'trial-balance' && renderTrialBalance()}
    </div>
  );
};

export default FinancialReportsPage;
