import React from 'react';
import Link from 'next/link';
import { Activity } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow">
      <div className="container py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Activity className="text-blue-600" size={32} />
          <h1 className="text-2xl font-bold text-gray-900">Digital Behavior Mirror</h1>
        </Link>
        <nav className="flex gap-6">
          <Link href="/" className="text-gray-600 hover:text-gray-900 font-medium">
            Home
          </Link>
          <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 font-medium">
            Dashboard
          </Link>
          <Link href="/sessions" className="text-gray-600 hover:text-gray-900 font-medium">
            Sessions
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
