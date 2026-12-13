'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home, Package, ShoppingCart, Settings, BarChart3, Menu, X, LogOut, User,
  ChevronDown, ChevronLeft, ChevronRight, DollarSign, Store, FileText,
  CreditCard, Bell, Undo2, Film, Ticket, Calendar, Image, ScanLine, Users
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { SellerRoute } from '@/components/ProtectedRoute';
import { buildApiUrl } from '@/config/api';
import { getPosStaffSession, clearPosStaffSession } from '@/config/posAuth';

interface LayoutProps {
  children: React.ReactNode;
}

interface VendorProfile {
  vendor_id: string;
  store_name: string;
  images: {
    logo?: string;
    banner?: string;
    carousel: string[];
    gallery: string[];
  };
}

const navigation = [
  { name: 'Dashboard', href: '/seller/dashboard', icon: Home },
  { name: 'Make Great Deals Today', href: '/seller/promotions', icon: Ticket },
  { name: 'Properties', href: '/seller/products', icon: Package },
  { name: 'Rooms & inventory', href: '/seller/variants', icon: Package },
  { name: 'Content', href: '/seller/content', icon: Image },
  { name: 'Bookings', href: '/seller/orders', icon: ShoppingCart },
  { name: 'Business profile', href: '/seller/store', icon: Store },
  { name: 'Analytics', href: '/seller/analytics', icon: BarChart3 },
  { name: 'Payouts', href: '/seller/payouts', icon: DollarSign },
  { name: 'Vouchers', href: '/seller/vouchers', icon: Ticket },
  { name: 'Documents', href: '/seller/documents', icon: FileText },
  { name: 'Settings', href: '/seller/settings', icon: Settings },
];

export default function SellerLayout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [vendorProfile, setVendorProfile] = useState<VendorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchVendorProfile();
    const savedState = localStorage.getItem('seller_sidebar_collapsed');
    if (savedState !== null) {
      setSidebarCollapsed(JSON.parse(savedState));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('seller_sidebar_collapsed', JSON.stringify(sidebarCollapsed));
  }, [sidebarCollapsed]);

  const fetchVendorProfile = async () => {
    try {
      const authToken =
        localStorage.getItem('admin_token') || localStorage.getItem('seller_token');
      const response = await fetch(buildApiUrl('/lmd/api/v1/retail/vendor/profile'), {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) setVendorProfile(data.data);
      }
    } catch (error) {
      console.error('Error fetching vendor profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const posSession = getPosStaffSession();

  const handleLogout = () => {
    clearPosStaffSession();
    if (posSession && !user) {
      router.push('/partner-with-us/login');
      return;
    }
    logout();
  };

  const LogoComponent = ({ size = 'h-8', showText = true }: { size?: string; showText?: boolean }) => {
    const [logoError, setLogoError] = useState(false);
    const logoUrl = vendorProfile?.images?.logo;
    useEffect(() => { setLogoError(false); }, [logoUrl]);
    const shouldShowFallback = !logoUrl || logoError;
    return (
      <div className="flex items-center">
        {logoUrl && !logoError && (
          <img src={logoUrl} alt="Logo" className={`${size} w-auto object-contain`} onError={() => setLogoError(true)} />
        )}
        {shouldShowFallback && (
          <img src="/images/logo.png" alt="Last Minutes Deal" className={`${size} w-auto object-contain`} />
        )}
        {showText && <span className="ml-2 text-lg font-semibold text-gray-900 truncate max-w-[120px]">{vendorProfile?.store_name || 'Seller'}</span>}
      </div>
    );
  };

  if (loading) {
    return (
      <SellerRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
        </div>
      </SellerRoute>
    );
  }

  return (
    <SellerRoute>
      {/* Container: Added w-full and overflow-x-hidden to prevent the whole site from shaking when you slide the row */}
      <div className="min-h-screen bg-white flex overflow-x-hidden w-full relative">

        {/* MOBILE SIDEBAR */}
        <div className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className={`fixed inset-y-0 left-0 w-64 bg-white transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex h-16 items-center justify-between px-4 border-b">
              <LogoComponent size="h-8" />
              <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="h-6 w-6" /></button>
            </div>
            <nav className="flex-1 space-y-1 px-2 py-4 overflow-y-auto scrollbar-hide">
              {navigation.map((item) => (
                <Link key={item.name} href={item.href} onClick={() => setSidebarOpen(false)} className={`group flex items-center px-2 py-3 text-sm font-medium rounded-md ${pathname === item.href ? 'bg-red-50 text-black' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <item.icon className="mr-3 h-5 w-5" /> {item.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* DESKTOP SIDEBAR */}
        <div className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 border-r border-gray-200 bg-white transition-all duration-300 z-40 ${sidebarCollapsed ? 'w-16' : 'w-64'}`}>
          <div className={`flex h-16 items-center px-4 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
            {!sidebarCollapsed ? <LogoComponent size="h-8" /> : <LogoComponent size="h-8" showText={false} />}
            {!sidebarCollapsed && <button onClick={() => setSidebarCollapsed(true)} className="p-1 text-gray-400 hover:text-gray-600"><ChevronLeft className="h-5 w-5" /></button>}
          </div>
          <nav className="flex-1 space-y-1 py-4 px-2 overflow-y-auto overflow-x-hidden">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href} title={sidebarCollapsed ? item.name : undefined} className={`group relative flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${pathname === item.href ? 'bg-red-50 text-black' : 'text-gray-600 hover:bg-gray-50'}`}>
                <item.icon className={`h-5 w-5 shrink-0 ${sidebarCollapsed ? '' : 'mr-3'}`} />
                {!sidebarCollapsed && <span className="whitespace-nowrap">{item.name}</span>}
                {sidebarCollapsed && (
                  <div className="absolute left-14 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">{item.name}</div>
                )}
              </Link>
            ))}
          </nav>
          {sidebarCollapsed && (
            <div className="p-2 border-t"><button onClick={() => setSidebarCollapsed(false)} className="w-full flex justify-center p-2 text-gray-400 hover:bg-gray-100 rounded-md"><ChevronRight className="h-5 w-5" /></button></div>
          )}
        </div>

  
        <div className={`flex flex-col flex-1 w-full max-w-full min-w-0 overflow-hidden transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:px-6 lg:px-8">
            <button type="button" className="p-2.5 text-gray-700 lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-6 w-6" /></button>

            <div className="flex flex-1 items-center justify-between min-w-0">
              <div className="lg:hidden"><LogoComponent size="h-6" showText={true} /></div>
              <div className="hidden lg:block text-sm font-medium text-gray-500 truncate">Welcome, <span className="text-gray-900 font-bold">{user?.firstName || posSession?.firstName}</span></div>

              <div className="flex items-center gap-x-4">
                <button className="p-2 text-gray-400 hover:text-gray-500 relative"><Bell className="h-6 w-6" /></button>

                <div className="relative">
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center text-sm font-medium text-gray-700 p-1 hover:bg-gray-50 rounded-full transition-all">
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold border border-green-200 uppercase">{user?.firstName?.charAt(0)}</div>
                    <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                      <div className="px-4 py-2 text-xs text-gray-500 border-b">{user?.email}</div>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                      >
                        <LogOut className="mr-3 h-4 w-4" /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

         
          <main className="flex-1 w-full min-w-0 overflow-x-hidden overflow-y-auto ">
            <div className="py-6 px-4 sm:px-6 lg:px-8 min-w-0 w-full  mx-auto">
              {children}
            </div>
          </main>
        </div>

        {userMenuOpen && <div className="fixed inset-0 z-20" onClick={() => setUserMenuOpen(false)} />}
      </div>
    </SellerRoute>
  );
}