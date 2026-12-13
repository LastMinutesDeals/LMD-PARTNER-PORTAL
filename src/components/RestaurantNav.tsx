'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Layout, Table, Settings } from 'lucide-react';

interface RestaurantNavProps {
  restaurantId?: string;
}

export default function RestaurantNav({ restaurantId }: RestaurantNavProps) {
  const pathname = usePathname();
  
  const navItems = [
    {
      href: '/seller/restaurants/dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Overview and analytics'
    },
    {
      href: '/seller/restaurants/layouts',
      label: 'Layouts',
      icon: Layout,
      description: 'Manage table layouts'
    },
    {
      href: '/seller/restaurants/tables',
      label: 'Tables',
      icon: Table,
      description: 'Table management & reservations'
    }
  ];

  const getHref = (baseHref: string) => {
    if (restaurantId) {
      return `${baseHref}?restaurant=${restaurantId}`;
    }
    return baseHref;
  };

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            const href = getHref(item.href);
            const active = isActive(item.href);
            
            return (
              <Link
                key={item.href}
                href={href}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  active
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
