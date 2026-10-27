import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  PlusCircle, 
  MessageSquare, 
  LogOut, 
  Search, 
  ShieldCheck,
  Package
} from 'lucide-react';

const Navbar = ({ 
  user, 
  searchTerm, 
  setSearchTerm, 
  onOpenListItem, 
  onOpenChat, 
  unreadCount = 0 
}) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Branding */}
          <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-gray-900 block leading-tight">
                IIIT Pune <span className="text-indigo-600">Mart</span>
              </span>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block">
                IIIT Pune Student Marketplace
              </span>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-xl mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search IIIT Pune textbooks, calculators, cycles, lab gear..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 hover:bg-gray-50 focus:bg-white border border-transparent focus:border-gray-300 rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/10 transition-all shadow-inner"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Right Action Icons & Profile */}
          <div className="flex items-center gap-3">
            
            {/* List an Item Button */}
            <button
              onClick={onOpenListItem}
              className="flex items-center gap-1.5 bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-sm hover:shadow active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Sell Item</span>
            </button>

            {/* Chat / Messages Button */}
            <button
              onClick={onOpenChat}
              className="relative p-2.5 text-gray-600 hover:text-black hover:bg-gray-100 rounded-full transition-colors"
              title="Campus Messages"
            >
              <MessageSquare className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-xs flex items-center justify-center shadow">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden lg:block text-left pr-1">
                  <div className="text-xs font-bold text-gray-800 leading-tight flex items-center gap-1">
                    {user?.name || 'Student'}
                    {user?.isVerified && (
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 inline" title="Verified Campus Student" />
                    )}
                  </div>
                  <div className="text-[10px] text-gray-400 truncate max-w-[110px]">
                    {user?.college || 'Verified College'}
                  </div>
                </div>
              </button>

              {dropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-2xl shadow-xl py-2 z-50 animate-fade-in text-sm"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="font-bold text-gray-900">{user?.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                      <ShieldCheck className="w-3 h-3" />
                      {user?.college ? user.college : 'Campus Verified'}
                    </div>
                  </div>

                  <Link
                    to="/my-listings"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-gray-700 hover:bg-gray-50 hover:text-black transition-colors"
                  >
                    <Package className="w-4 h-4 text-gray-500" />
                    My Listings & Status
                  </Link>

                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenChat();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-gray-700 hover:bg-gray-50 hover:text-black transition-colors text-left"
                  >
                    <MessageSquare className="w-4 h-4 text-gray-500" />
                    In-App Messages
                  </button>

                  <div className="border-t border-gray-100 my-1"></div>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors text-left font-medium"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Mobile Search Input */}
        <div className="md:hidden pb-3">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search campus items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 focus:bg-white border border-transparent focus:border-gray-300 rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
            />
          </div>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
