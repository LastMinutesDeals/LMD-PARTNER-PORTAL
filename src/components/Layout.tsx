'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Package,
  Users,
  Settings,
  BarChart3,
  Menu,
  X,
  LogOut,
  User,
  ChevronDown,
  DollarSign,
  Percent,
  TagIcon,
  Ticket,
  Bell,
  Globe,
  BedDouble,
  Shield,
  ScrollText
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useVendorTerm } from '@/hooks/useVendorTerm';
import { useVendorContext } from '@/contexts/VendorContext';
import { canAccessRoute } from '@/config/routes';

interface LayoutProps {
  children: React.ReactNode;
}



export default function Layout({ children }: LayoutProps) {
  const { i18n } = useTranslation();
  const { term } = useVendorTerm();
  const { vendorType, setVendorType } = useVendorContext();

  const navigation = [
    { name: term('ui.dashboard', 'Dashboard'), href: '/dashboard', icon: Home },
    { name: term('ui.categories', 'Categories'), href: '/categories', icon: Package },
    { name: term('ui.subcategories', 'Subcategories'), href: '/subcategories', icon: Package },
    { name: term('core.item_plural', 'Products'), href: '/products', icon: Package },
    { name: term('ui.brands', 'Brands'), href: '/brands', icon: TagIcon },
    { name: term('ui.vendors', 'Vendors'), href: '/vendors', icon: Users },
    { name: term('ui.customers', 'Customers'), href: '/customers', icon: Users },
    { name: term('core.order_plural', 'Orders'), href: '/orders', icon: Package },
    { name: term('ui.ratehawk_hotels', 'RateHawk Hotels'), href: '/ratehawk-hotels', icon: BedDouble },
    { name: term('ui.hotelbeds_hotels', 'Hotelbeds Hotels'), href: '/hotelbeds-hotels', icon: BedDouble },
    { name: term('ui.nuitee_hotels', 'Nuitee Hotels'), href: '/nuitee-hotels', icon: BedDouble },
    { name: term('ui.fxport_hotels', 'FX-Port Hotels'), href: '/fxport-hotels', icon: BedDouble },
    { name: term('ui.duffel_hotels', 'Duffel Hotels'), href: '/duffel-hotels', icon: BedDouble },
    { name: term('ui.payouts', 'Payouts'), href: '/payouts', icon: DollarSign },
    { name: term('ui.wishlist', 'Wishlist'), href: '/wishlist', icon: Package },
    { name: 'City Requests', href: '/city-requests', icon: BarChart3 },
    { name: term('ui.vouchers', 'Vouchers'), href: '/vouchers', icon: Ticket },
    { name: term('ui.fcm', 'FCM Messaging'), href: '/fcm-messaging', icon: Bell },
    { name: term('ui.advertising', 'Advertising'), href: '/advertising', icon: BarChart3 },
    { name: term('ui.analytics', 'Analytics'), href: '/analytics', icon: BarChart3 },
    { name: term('ui.settings', 'Settings'), href: '/settings', icon: Settings },
    { name: term('ui.discounts', 'Discounts'), href: '/discounts', icon: Percent },
    { name: term('ui.roles', 'Roles & Permissions'), href: '/roles', icon: Shield },
    { name: term('ui.staff', 'Staff'), href: '/staff', icon: Users },
    { name: term('ui.audit_log', 'Audit Log'), href: '/audit-log', icon: ScrollText },
    { name: 'Partner Applications', href: '/partner-applications', icon: Users },
  ];

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [vendorMenuOpen, setVendorMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  // Single source of truth is ROUTE_CONFIGS (routes.ts) — the same
  // role+permission data the route guards already enforce, instead of a
  // separate hardcoded blocklist that can drift out of sync with it (it had:
  // fcm-messaging was hidden from MANAGER here but never actually gated by
  // role/permission in ROUTE_CONFIGS, so the link was hidden yet the page
  // was reachable by URL — this fixes that mismatch too).
  const filteredNavigation = navigation.filter((item) => {
    if (!user) return true;
    return canAccessRoute(item.href, user.role, user.permissions || []);
  });

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white">
          <div className="flex h-16 items-center justify-between px-4">
            <div className="flex items-center">
              <img
                src="/images/logo.png"
                alt="LMD Logo"
                className="h-8 w-auto object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
              <div className="hidden h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                LMD
              </div>
              <span className="ml-2 text-lg font-semibold text-gray-900">LMD Admin</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 min-h-0 space-y-1 px-2 py-4 overflow-y-auto">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${isActive
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow min-h-0 bg-white border-r border-gray-200">
          <div className="flex h-16 items-center px-4">
            <div className="flex items-center">
              <img
                src="/images/logo.png"
                alt="LMD Logo"
                className="h-8 w-auto object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
              <div className="hidden h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                LMD
              </div>
              <span className="ml-2 text-lg font-semibold text-gray-900">LMD Admin</span>
            </div>
          </div>
          <nav className="flex-1 min-h-0 space-y-1 px-2 py-4 overflow-y-auto">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${isActive
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            {/* Logo in top bar for mobile */}
            <div className="flex items-center lg:hidden">
              <img
                src="/images/logo.png"
                alt="LMD Logo"
                className="h-6 w-auto object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
              <div className="hidden h-6 w-6 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-xs">
                LMD
              </div>
            </div>

            <div className="flex flex-1" />

            {/* Vendor Type Selection */}
            <div className="relative">
              <button
                onClick={() => setVendorMenuOpen(!vendorMenuOpen)}
                className="flex items-center pt-2 text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-1 bg-gray-50 rounded-md border border-gray-100"
              >
                <span className="mr-2 text-xs font-bold uppercase tracking-wider">{vendorType}</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {vendorMenuOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100">
                  {['Retail', 'Hotel', 'Buffet', 'Event', 'Movies'].map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        setVendorType(type as any);
                        setVendorMenuOpen(false);
                      }}
                      className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language Selection */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center pt-2 text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-1 bg-gray-50 rounded-md border border-gray-100"
              >
                <Globe className="h-5 w-5 mr-1" />
                <span className="uppercase text-xs font-bold">{i18n.language}</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100">
                  <button
                    onClick={() => {
                      i18n.changeLanguage('en');
                      setLangMenuOpen(false);
                    }}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    English
                  </button>
                  <button
                    onClick={() => {
                      i18n.changeLanguage('hi');
                      setLangMenuOpen(false);
                    }}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    हिन्दी (Hindi)
                  </button>
                  <button
                    onClick={() => {
                      i18n.changeLanguage('pa');
                      setLangMenuOpen(false);
                    }}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    ਪੰਜਾਬੀ (Punjabi)
                  </button>
                  <button
                    onClick={() => {
                      i18n.changeLanguage('gu');
                      setLangMenuOpen(false);
                    }}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    ગુજરાતી (Gujarati)
                  </button>
                </div>
              )}
            </div>
            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center pt-2 text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                <User className="h-5 w-5" />
                <span className="hidden lg:block">
                  {user?.firstName} {user?.lastName}
                </span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-auto bg-white rounded-md shadow-lg py-1 z-50">
                  <div className="px-4 py-2 text-sm text-gray-700 border-b border-gray-100">
                    <div className="font-medium">{user?.firstName} {user?.lastName}</div>
                    <div className="text-gray-500">{user?.email}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-400 hover:bg-gray-100"
                  >
                    <LogOut className="mr-3 h-4 w-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>

      {/* Overlay for user menu */}
      {userMenuOpen && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setUserMenuOpen(false)}
        />
      )}
    </div>
  );
} 