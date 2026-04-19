import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  SquaresFour,
  PlusCircle,
  Package,
  SignOut,
  Receipt,
  List,
  X,
} from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', icon: SquaresFour, label: 'Dashboard' },
  { to: '/invoices/new', icon: PlusCircle, label: 'New Invoice' },
  { to: '/items', icon: Package, label: 'Items' },
];

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const closeMobile = () => setMobileOpen(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-surface-700 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shrink-0">
            <Receipt size={18} weight="bold" className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">InvoiceFlow</p>
            <p className="text-surface-400 text-xs leading-tight">Billing Manager</p>
          </div>
        </div>
        <button onClick={closeMobile} className="lg:hidden text-surface-400 hover:text-white p-1">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={closeMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-600 text-white'
                  : 'text-surface-400 hover:bg-surface-800 hover:text-surface-100'
              }`
            }
          >
            <Icon size={17} weight="duotone" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-surface-700">
        <div className="px-3 py-2 mb-1">
          <p className="text-white text-xs font-semibold truncate">{user?.name}</p>
          <p className="text-surface-500 text-xs truncate">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-surface-400 hover:bg-surface-800 hover:text-red-400 transition-colors"
        >
          <SignOut size={17} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-56 bg-surface-900 flex-col shrink-0 fixed h-full z-20">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={closeMobile} />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-surface-900 z-40 flex flex-col transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:ml-56 flex flex-col min-h-screen">
        {/* Mobile topbar */}
        <header className="lg:hidden sticky top-0 z-20 bg-white border-b border-surface-200 px-4 py-3 flex items-center gap-3 shadow-sm">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-surface-600 hover:bg-surface-100 transition-colors"
          >
            <List size={22} weight="bold" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <Receipt size={15} weight="bold" className="text-white" />
            </div>
            <span className="font-bold text-surface-900 text-sm">InvoiceFlow</span>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
};

export default Layout;