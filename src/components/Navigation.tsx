'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'タイマー' },
  { href: '/projects', label: 'プロジェクト' },
  { href: '/report', label: 'レポート' },
  { href: '/news', label: '建築ニュース' },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-gray-800 text-white">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center h-14">
          <span className="font-bold text-lg mr-8">工数トラッカー</span>
          <div className="flex gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded transition-colors ${
                  pathname === item.href
                    ? 'bg-gray-700'
                    : 'hover:bg-gray-700'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
