import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppSelector, useAppDispatch } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { toggleSidebar, toggleTheme, setIsMobile, setSidebarOpen } from '@/store/slices/uiSlice';
import clsx from 'clsx';
import {
  HomeIcon,
  ShoppingCartIcon,
  TruckIcon,
  CubeIcon,
  CogIcon,
  ChartBarIcon,
  UsersIcon,
  WrenchScrewdriverIcon,
  ClipboardDocumentCheckIcon,
  BanknotesIcon,
  Bars3Icon,
  XMarkIcon,
  SunIcon,
  MoonIcon,
  ChevronDownIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  CreditCardIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';
import { Menu, Transition } from '@headlessui/react';
import { Fragment } from 'react';

interface NavItem {
  name: string;
  nameKey: string;
  href: string;
  icon: typeof HomeIcon;
  children?: { name: string; nameKey: string; href: string }[];
}

const navigation: NavItem[] = [
  { name: 'Dashboard', nameKey: 'nav.dashboard', href: '/dashboard', icon: HomeIcon },
  {
    name: 'Sales',
    nameKey: 'nav.sales',
    href: '/sales',
    icon: ShoppingCartIcon,
    children: [
      { name: 'Customers', nameKey: 'sales.customers', href: '/sales/customers' },
      { name: 'Quotations', nameKey: 'sales.quotations', href: '/sales/quotations' },
      { name: 'Sales Orders', nameKey: 'sales.salesOrders', href: '/sales/orders' },
      { name: 'Invoices', nameKey: 'sales.invoices', href: '/sales/invoices' },
    ],
  },
  {
    name: 'Purchase',
    nameKey: 'nav.purchase',
    href: '/purchase',
    icon: TruckIcon,
    children: [
      { name: 'Suppliers', nameKey: 'purchase.suppliers', href: '/purchase/suppliers' },
      { name: 'Purchase Orders', nameKey: 'purchase.purchaseOrders', href: '/purchase/orders' },
      { name: 'Goods Receipts', nameKey: 'purchase.goodsReceipts', href: '/purchase/goods-receipt' },
    ],
  },
  {
    name: 'Inventory',
    nameKey: 'nav.inventory',
    href: '/inventory',
    icon: CubeIcon,
    children: [
      { name: 'Items', nameKey: 'inventory.items', href: '/inventory/items' },
      { name: 'Warehouses', nameKey: 'inventory.warehouses', href: '/inventory/warehouses' },
      { name: 'Stock Balance', nameKey: 'inventory.stockBalance', href: '/inventory/stock' },
    ],
  },
  {
    name: 'Production',
    nameKey: 'nav.production',
    href: '/production',
    icon: CogIcon,
    children: [
      { name: 'BOM', nameKey: 'production.bom', href: '/production/bom' },
      { name: 'Production Orders', nameKey: 'production.productionOrders', href: '/production/orders' },
    ],
  },
  {
    name: 'Quality',
    nameKey: 'nav.quality',
    href: '/qc',
    icon: ClipboardDocumentCheckIcon,
    children: [
      { name: 'QC Inspections', nameKey: 'qc.inspections', href: '/qc/inspections' },
    ],
  },
  {
    name: 'Maintenance',
    nameKey: 'nav.maintenance',
    href: '/maintenance',
    icon: WrenchScrewdriverIcon,
    children: [
      { name: 'Maintenance Requests', nameKey: 'maintenance.requests', href: '/maintenance/requests' },
    ],
  },
  {
    name: 'HR',
    nameKey: 'nav.hr',
    href: '/hr',
    icon: UsersIcon,
    children: [
      { name: 'Employees', nameKey: 'hr.employees', href: '/hr/employees' },
    ],
  },
  {
    name: 'Accounting',
    nameKey: 'nav.accounting',
    href: '/accounting',
    icon: BanknotesIcon,
    children: [
      { name: 'Chart of Accounts', nameKey: 'accounting.chartOfAccounts', href: '/accounting/chart-of-accounts' },
      { name: 'Journal Entries', nameKey: 'accounting.journalEntries', href: '/accounting/journal-entries' },
      { name: 'Financial Reports', nameKey: 'accounting.reports', href: '/accounting/reports' },
    ],
  },
  { name: 'Reports', nameKey: 'nav.reports', href: '/reports', icon: ChartBarIcon },
];

const MainLayout = () => {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { user } = useAppSelector((state) => state.auth);
  const { sidebarOpen, theme, isMobile } = useAppSelector((state) => state.ui);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  // Handle responsive
  useEffect(() => {
    const handleResize = () => {
      dispatch(setIsMobile(window.innerWidth < 1024));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [dispatch]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    if (isMobile) {
      dispatch(setSidebarOpen(false));
    }
  }, [location.pathname, isMobile, dispatch]);

  const toggleExpanded = (name: string) => {
    setExpandedItems((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  const isActive = (href: string) => {
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'th' ? 'en' : 'th';
    i18n.changeLanguage(newLang);
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      {/* Mobile sidebar backdrop */}
      <Transition
        show={sidebarOpen && isMobile}
        as={Fragment}
        enter="transition-opacity ease-linear duration-300"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="transition-opacity ease-linear duration-300"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => dispatch(setSidebarOpen(false))}
        />
      </Transition>

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-secondary-800 border-r border-secondary-200 dark:border-secondary-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-secondary-200 dark:border-secondary-700">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <span className="text-lg font-bold text-secondary-900 dark:text-white">ERP System</span>
          </Link>
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="lg:hidden p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700"
          >
            <XMarkIcon className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navigation.map((item) => (
            <div key={item.name}>
              {item.children ? (
                <>
                  <button
                    onClick={() => toggleExpanded(item.name)}
                    className={clsx(
                      'w-full sidebar-item',
                      isActive(item.href) && 'sidebar-item-active'
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="flex-1 text-left">{t(item.nameKey)}</span>
                    <ChevronDownIcon
                      className={clsx(
                        'w-4 h-4 transition-transform',
                        expandedItems.includes(item.name) && 'rotate-180'
                      )}
                    />
                  </button>
                  <Transition
                    show={expandedItems.includes(item.name)}
                    enter="transition-all duration-200 ease-out"
                    enterFrom="opacity-0 max-h-0"
                    enterTo="opacity-100 max-h-96"
                    leave="transition-all duration-200 ease-in"
                    leaveFrom="opacity-100 max-h-96"
                    leaveTo="opacity-0 max-h-0"
                  >
                    <div className="ml-8 mt-1 space-y-1 overflow-hidden">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          to={child.href}
                          className={clsx(
                            'block px-3 py-2 rounded-lg text-sm',
                            isActive(child.href)
                              ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 font-medium'
                              : 'text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700/50'
                          )}
                        >
                          {t(child.nameKey)}
                        </Link>
                      ))}
                    </div>
                  </Transition>
                </>
              ) : (
                <Link
                  to={item.href}
                  className={clsx(
                    'sidebar-item',
                    isActive(item.href) && 'sidebar-item-active'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{t(item.nameKey)}</span>
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Subscription Status */}
        <div className="p-4 border-t border-secondary-200 dark:border-secondary-700">
          <Link
            to="/subscription"
            className="block p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
          >
            <div className="flex items-center gap-2 text-primary-700 dark:text-primary-400">
              <CreditCardIcon className="w-5 h-5" />
              <span className="font-medium">{t('subscription.title')}</span>
            </div>
            <p className="text-xs text-primary-600 dark:text-primary-500 mt-1">
              ฿1,500/เดือน • 30 วันเหลือ
            </p>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className={clsx('transition-all duration-300', !isMobile && sidebarOpen && 'lg:ml-64')}>
        {/* Header */}
        <header className="h-16 bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700 sticky top-0 z-30">
          <div className="h-full flex items-center justify-between px-4">
            {/* Left side */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => dispatch(toggleSidebar())}
                className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700"
              >
                <Bars3Icon className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
              </button>
              
              {/* Company Name */}
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-secondary-900 dark:text-white">
                  {user?.companyName}
                </p>
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 text-secondary-600 dark:text-secondary-400"
              >
                <span className="text-sm font-medium">{i18n.language.toUpperCase()}</span>
              </button>

              {/* Theme Toggle */}
              <button
                onClick={() => dispatch(toggleTheme())}
                className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700"
              >
                {theme === 'dark' ? (
                  <SunIcon className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
                ) : (
                  <MoonIcon className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
                )}
              </button>

              {/* User Menu */}
              <Menu as="div" className="relative">
                <Menu.Button className="flex items-center gap-2 p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700">
                  <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-white">
                      {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                    </span>
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                    {user?.fullName}
                  </span>
                  <ChevronDownIcon className="w-4 h-4 text-secondary-400" />
                </Menu.Button>

                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="dropdown">
                    <div className="px-4 py-3 border-b border-secondary-200 dark:border-secondary-700">
                      <p className="text-sm font-medium text-secondary-900 dark:text-white">
                        {user?.fullName}
                      </p>
                      <p className="text-xs text-secondary-500 dark:text-secondary-400">
                        {user?.email}
                      </p>
                    </div>
                    <div className="py-1">
                      <Menu.Item>
                        {({ active }) => (
                          <Link
                            to="/settings"
                            className={clsx('dropdown-item flex items-center gap-2', active && 'bg-secondary-100 dark:bg-secondary-700')}
                          >
                            <Cog6ToothIcon className="w-4 h-4" />
                            {t('settings.title')}
                          </Link>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <Link
                            to="/profile"
                            className={clsx('dropdown-item flex items-center gap-2', active && 'bg-secondary-100 dark:bg-secondary-700')}
                          >
                            <UserCircleIcon className="w-4 h-4" />
                            โปรไฟล์
                          </Link>
                        )}
                      </Menu.Item>
                    </div>
                    <div className="py-1 border-t border-secondary-200 dark:border-secondary-700">
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={handleLogout}
                            className={clsx('dropdown-item flex items-center gap-2 text-danger-600', active && 'bg-secondary-100 dark:bg-secondary-700')}
                          >
                            <ArrowRightOnRectangleIcon className="w-4 h-4" />
                            {t('auth.logout')}
                          </button>
                        )}
                      </Menu.Item>
                    </div>
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
