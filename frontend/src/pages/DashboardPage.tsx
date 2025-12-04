import { useTranslation } from 'react-i18next';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  Factory,
  AlertTriangle,
  Clock,
  CheckCircle,
  ArrowRight,
  BarChart3,
  FileText,
  Bell,
} from 'lucide-react';

// Mock data for demonstration
const stats = [
  {
    title: 'ยอดขายวันนี้',
    titleEn: 'Today Sales',
    value: '฿125,430',
    change: '+12.5%',
    changeType: 'increase',
    icon: DollarSign,
    color: 'primary',
  },
  {
    title: 'คำสั่งซื้อรอดำเนินการ',
    titleEn: 'Pending Orders',
    value: '23',
    change: '-5.2%',
    changeType: 'decrease',
    icon: ShoppingCart,
    color: 'accent',
  },
  {
    title: 'สินค้าใกล้หมด',
    titleEn: 'Low Stock Items',
    value: '8',
    change: '+2',
    changeType: 'warning',
    icon: Package,
    color: 'warning',
  },
  {
    title: 'งานผลิตวันนี้',
    titleEn: 'Production Today',
    value: '156',
    change: '+8.3%',
    changeType: 'increase',
    icon: Factory,
    color: 'success',
  },
];

const recentOrders = [
  { id: 'SO-2024-0125', customer: 'บริษัท ABC จำกัด', amount: '฿45,000', status: 'pending', date: '2024-01-15 10:30' },
  { id: 'SO-2024-0124', customer: 'ห้างหุ้นส่วน XYZ', amount: '฿28,500', status: 'confirmed', date: '2024-01-15 09:15' },
  { id: 'SO-2024-0123', customer: 'บริษัท DEF จำกัด', amount: '฿67,200', status: 'shipped', date: '2024-01-14 16:45' },
  { id: 'SO-2024-0122', customer: 'ร้าน GHI', amount: '฿12,800', status: 'delivered', date: '2024-01-14 14:20' },
  { id: 'SO-2024-0121', customer: 'บริษัท JKL จำกัด', amount: '฿89,600', status: 'delivered', date: '2024-01-14 11:00' },
];

const lowStockItems = [
  { code: 'ITM-001', name: 'วัตถุดิบ A', current: 50, minimum: 100, unit: 'kg' },
  { code: 'ITM-015', name: 'ชิ้นส่วน B', current: 25, minimum: 50, unit: 'pcs' },
  { code: 'ITM-023', name: 'บรรจุภัณฑ์ C', current: 100, minimum: 200, unit: 'box' },
  { code: 'ITM-042', name: 'น้ำมัน D', current: 10, minimum: 30, unit: 'liter' },
];

const productionOrders = [
  { id: 'PO-2024-0045', product: 'สินค้า X', quantity: 500, progress: 75, status: 'in-progress' },
  { id: 'PO-2024-0044', product: 'สินค้า Y', quantity: 200, progress: 100, status: 'completed' },
  { id: 'PO-2024-0043', product: 'สินค้า Z', quantity: 1000, progress: 30, status: 'in-progress' },
  { id: 'PO-2024-0042', product: 'สินค้า W', quantity: 150, progress: 0, status: 'pending' },
];

const notifications = [
  { id: 1, type: 'warning', message: 'วัตถุดิบ A ใกล้หมด กรุณาสั่งซื้อเพิ่ม', time: '5 นาทีที่แล้ว' },
  { id: 2, type: 'info', message: 'คำสั่งซื้อ SO-2024-0125 รอการอนุมัติ', time: '15 นาทีที่แล้ว' },
  { id: 3, type: 'success', message: 'งานผลิต PO-2024-0044 เสร็จสมบูรณ์', time: '1 ชั่วโมงที่แล้ว' },
  { id: 4, type: 'warning', message: 'เครื่องจักร MC-003 ถึงกำหนดบำรุงรักษา', time: '2 ชั่วโมงที่แล้ว' },
];

const statusColors: Record<string, string> = {
  pending: 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400',
  confirmed: 'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400',
  shipped: 'bg-accent-100 text-accent-800 dark:bg-accent-900/20 dark:text-accent-400',
  delivered: 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400',
  'in-progress': 'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400',
  completed: 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400',
};

const statusLabels: Record<string, string> = {
  pending: 'รอดำเนินการ',
  confirmed: 'ยืนยันแล้ว',
  shipped: 'จัดส่งแล้ว',
  delivered: 'ส่งถึงแล้ว',
  'in-progress': 'กำลังผลิต',
  completed: 'เสร็จสิ้น',
};

const DashboardPage = () => {
  const { t, i18n } = useTranslation();
  const isThaiLang = i18n.language === 'th';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            {t('menu.dashboard')}
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            ภาพรวมการดำเนินงานของบริษัท
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select className="input py-2 text-sm">
            <option value="today">วันนี้</option>
            <option value="week">สัปดาห์นี้</option>
            <option value="month">เดือนนี้</option>
            <option value="year">ปีนี้</option>
          </select>
          <button className="btn-primary">
            <FileText className="w-4 h-4 mr-2" />
            ออกรายงาน
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="card p-5 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary-600 dark:text-secondary-400">
                    {isThaiLang ? stat.title : stat.titleEn}
                  </p>
                  <p className="text-2xl font-bold text-secondary-900 dark:text-white mt-1">
                    {stat.value}
                  </p>
                  <div className="flex items-center mt-2">
                    {stat.changeType === 'increase' && (
                      <TrendingUp className="w-4 h-4 text-success-600 mr-1" />
                    )}
                    {stat.changeType === 'decrease' && (
                      <TrendingDown className="w-4 h-4 text-danger-600 mr-1" />
                    )}
                    {stat.changeType === 'warning' && (
                      <AlertTriangle className="w-4 h-4 text-warning-600 mr-1" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        stat.changeType === 'increase'
                          ? 'text-success-600'
                          : stat.changeType === 'decrease'
                          ? 'text-danger-600'
                          : 'text-warning-600'
                      }`}
                    >
                      {stat.change}
                    </span>
                    <span className="text-xs text-secondary-500 ml-1">
                      จากเมื่อวาน
                    </span>
                  </div>
                </div>
                <div
                  className={`p-3 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/20`}
                >
                  <Icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900 dark:text-white">
              กราฟยอดขาย
            </h2>
            <BarChart3 className="w-5 h-5 text-secondary-400" />
          </div>
          <div className="h-64 flex items-center justify-center bg-secondary-50 dark:bg-secondary-800/50 rounded-lg">
            <div className="text-center text-secondary-500 dark:text-secondary-400">
              <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>กราฟยอดขายรายเดือน</p>
              <p className="text-sm">(ใช้ Chart.js หรือ Recharts)</p>
            </div>
          </div>
        </div>

        {/* Production Overview */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900 dark:text-white">
              สถานะงานผลิต
            </h2>
            <button className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center">
              ดูทั้งหมด <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
          <div className="space-y-4">
            {productionOrders.map((order) => (
              <div key={order.id} className="flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-secondary-900 dark:text-white truncate">
                      {order.id} - {order.product}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${statusColors[order.status]}`}>
                      {statusLabels[order.status]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          order.progress === 100
                            ? 'bg-success-500'
                            : order.progress > 50
                            ? 'bg-primary-500'
                            : 'bg-warning-500'
                        }`}
                        style={{ width: `${order.progress}%` }}
                      />
                    </div>
                    <span className="text-sm text-secondary-600 dark:text-secondary-400 w-12 text-right">
                      {order.progress}%
                    </span>
                  </div>
                  <p className="text-xs text-secondary-500 mt-1">
                    จำนวน: {order.quantity.toLocaleString()} ชิ้น
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 card">
          <div className="p-5 border-b border-secondary-200 dark:border-secondary-700">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-white">
                คำสั่งซื้อล่าสุด
              </h2>
              <button className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center">
                ดูทั้งหมด <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-secondary-50 dark:bg-secondary-800/50">
                  <th className="px-5 py-3 text-left text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase">
                    เลขที่
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase">
                    ลูกค้า
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase">
                    จำนวนเงิน
                  </th>
                  <th className="px-5 py-3 text-center text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase">
                    สถานะ
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase">
                    วันที่
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-200 dark:divide-secondary-700">
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-secondary-50 dark:hover:bg-secondary-800/50 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-4">
                      <span className="font-medium text-primary-600 dark:text-primary-400">
                        {order.id}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-secondary-900 dark:text-white">
                      {order.customer}
                    </td>
                    <td className="px-5 py-4 text-right font-medium text-secondary-900 dark:text-white">
                      {order.amount}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColors[order.status]}`}>
                        {statusLabels[order.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-secondary-500 dark:text-secondary-400">
                      {order.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="card">
          <div className="p-5 border-b border-secondary-200 dark:border-secondary-700">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-secondary-900 dark:text-white flex items-center">
                <AlertTriangle className="w-5 h-5 text-warning-500 mr-2" />
                สินค้าใกล้หมด
              </h2>
            </div>
          </div>
          <div className="divide-y divide-secondary-200 dark:divide-secondary-700">
            {lowStockItems.map((item) => (
              <div key={item.code} className="p-4 hover:bg-secondary-50 dark:hover:bg-secondary-800/50 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-secondary-900 dark:text-white">
                    {item.name}
                  </span>
                  <span className="text-xs text-secondary-500">{item.code}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-danger-600 dark:text-danger-400 font-medium">
                      {item.current}
                    </span>
                    <span className="text-secondary-400">/</span>
                    <span className="text-secondary-500">{item.minimum}</span>
                    <span className="text-xs text-secondary-400">{item.unit}</span>
                  </div>
                  <button className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400">
                    สั่งซื้อ
                  </button>
                </div>
                <div className="mt-2 h-1.5 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-danger-500 rounded-full"
                    style={{ width: `${(item.current / item.minimum) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-secondary-200 dark:border-secondary-700">
            <button className="w-full text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center justify-center">
              ดูรายการทั้งหมด <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notifications */}
        <div className="card">
          <div className="p-5 border-b border-secondary-200 dark:border-secondary-700">
            <h2 className="text-lg font-semibold text-secondary-900 dark:text-white flex items-center">
              <Bell className="w-5 h-5 mr-2" />
              การแจ้งเตือน
            </h2>
          </div>
          <div className="divide-y divide-secondary-200 dark:divide-secondary-700">
            {notifications.map((notif) => (
              <div key={notif.id} className="p-4 hover:bg-secondary-50 dark:hover:bg-secondary-800/50 transition-colors cursor-pointer">
                <div className="flex items-start gap-3">
                  <div
                    className={`p-1.5 rounded-full ${
                      notif.type === 'warning'
                        ? 'bg-warning-100 dark:bg-warning-900/20'
                        : notif.type === 'success'
                        ? 'bg-success-100 dark:bg-success-900/20'
                        : 'bg-primary-100 dark:bg-primary-900/20'
                    }`}
                  >
                    {notif.type === 'warning' && (
                      <AlertTriangle className="w-4 h-4 text-warning-600 dark:text-warning-400" />
                    )}
                    {notif.type === 'success' && (
                      <CheckCircle className="w-4 h-4 text-success-600 dark:text-success-400" />
                    )}
                    {notif.type === 'info' && (
                      <Clock className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-secondary-900 dark:text-white">
                      {notif.message}
                    </p>
                    <p className="text-xs text-secondary-500 mt-1">{notif.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card p-5">
          <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            การดำเนินการด่วน
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors text-left">
              <ShoppingCart className="w-6 h-6 text-primary-600 dark:text-primary-400 mb-2" />
              <p className="font-medium text-secondary-900 dark:text-white text-sm">
                สร้างใบเสนอราคา
              </p>
            </button>
            <button className="p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors text-left">
              <Package className="w-6 h-6 text-accent-600 dark:text-accent-400 mb-2" />
              <p className="font-medium text-secondary-900 dark:text-white text-sm">
                รับสินค้า
              </p>
            </button>
            <button className="p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors text-left">
              <Factory className="w-6 h-6 text-success-600 dark:text-success-400 mb-2" />
              <p className="font-medium text-secondary-900 dark:text-white text-sm">
                สร้างงานผลิต
              </p>
            </button>
            <button className="p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors text-left">
              <Users className="w-6 h-6 text-warning-600 dark:text-warning-400 mb-2" />
              <p className="font-medium text-secondary-900 dark:text-white text-sm">
                เพิ่มลูกค้า
              </p>
            </button>
          </div>
        </div>

        {/* System Info */}
        <div className="card p-5">
          <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            ข้อมูลระบบ
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-secondary-600 dark:text-secondary-400">แพ็คเกจ</span>
              <span className="font-medium text-secondary-900 dark:text-white">
                Standard
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-secondary-600 dark:text-secondary-400">หมดอายุ</span>
              <span className="font-medium text-secondary-900 dark:text-white">
                15 ก.พ. 2567
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-secondary-600 dark:text-secondary-400">ผู้ใช้งาน</span>
              <span className="font-medium text-secondary-900 dark:text-white">
                12 / 20 คน
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-secondary-600 dark:text-secondary-400">พื้นที่ใช้งาน</span>
              <span className="font-medium text-secondary-900 dark:text-white">
                2.4 / 10 GB
              </span>
            </div>
            <div className="pt-4 border-t border-secondary-200 dark:border-secondary-700">
              <button className="w-full btn-outline text-sm">
                อัพเกรดแพ็คเกจ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
