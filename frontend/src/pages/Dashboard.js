import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import ListItemModal from '../components/ListItemModal';
import ChatDrawer from '../components/ChatDrawer';
import ReviewModal from '../components/ReviewModal';
import { 
  BookOpen, 
  Laptop, 
  Home, 
  Coffee, 
  Bike, 
  Layers, 
  Sparkles, 
  ShieldCheck, 
  MapPin, 
  Zap,
  SlidersHorizontal
} from 'lucide-react';

const API_BASE = `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api`;

const categories = [
  { name: 'All', icon: Layers },
  { name: 'Textbooks', icon: BookOpen },
  { name: 'Electronics', icon: Laptop },
  { name: 'Dorm Gear', icon: Coffee },
  { name: 'Cycles & Mobility', icon: Bike },
  { name: 'Housing', icon: Home },
  { name: 'Others', icon: Sparkles },
];

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Modals & Drawers state
  const [isListItemModalOpen, setIsListItemModalOpen] = useState(false);
  const [selectedProductForDetail, setSelectedProductForDetail] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatProduct, setChatProduct] = useState(null);
  const [chatOtherUser, setChatOtherUser] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [targetSellerForReview, setTargetSellerForReview] = useState(null);

  // 1. Fetch current authenticated student
  useEffect(() => {
    const fetchMe = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const user = await res.json();
          setCurrentUser(user);
        }
      } catch (err) {
        console.error('Error fetching current user:', err);
      }
    };
    fetchMe();
  }, []);

  // 2. Fetch products with active filters
  const fetchProducts = async () => {
    setLoading(true);
    try {
      let queryParams = new URLSearchParams();
      if (searchTerm.trim()) queryParams.append('search', searchTerm.trim());
      if (selectedCategory !== 'All') queryParams.append('category', selectedCategory);
      if (selectedCondition !== 'All') queryParams.append('condition', selectedCondition);
      if (sortBy) queryParams.append('sort', sortBy);

      const res = await fetch(`${API_BASE}/products?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 250); // Debounce search
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, selectedCategory, selectedCondition, sortBy]);

  // Open Chat Handlers
  const handleStartChat = (product) => {
    setSelectedProductForDetail(null);
    setChatProduct(product);
    setChatOtherUser(product.seller);
    setIsChatOpen(true);
  };

  const handleOpenGeneralChat = () => {
    // If no active product selected, opens inbox view
    setChatProduct(null);
    setChatOtherUser(null);
    setIsChatOpen(true);
  };

  // Open Review Modal Handler
  const handleOpenReview = (seller) => {
    setTargetSellerForReview(seller);
    setIsReviewModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 font-sans flex flex-col">
      
      {/* Navigation Bar */}
      <Navbar
        user={currentUser}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onOpenListItem={() => setIsListItemModalOpen(true)}
        onOpenChat={handleOpenGeneralChat}
      />

      {/* Hero Campus Banner */}
      <div className="bg-gradient-to-b from-white to-gray-50/50 border-b border-gray-200/80 py-10 sm:py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 px-3.5 py-1.5 rounded-full text-xs font-bold mb-4 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            Verified Campus Marketplace for IIIT Pune Students & Faculty
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-gray-950 tracking-tight max-w-3xl mx-auto leading-tight">
            Buy, Sell & Trade Gear <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Within IIIT Pune Campus</span>
          </h1>

          <p className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto mt-3 font-medium">
            No strangers, zero shipping fees, and no scams. Connect with verified IIIT Pune batchmates and exchange textbooks, electronics, and dorm essentials directly on campus.
          </p>

          {/* Quick Value Props Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-6 text-xs font-semibold text-gray-600">
            <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-gray-200/80 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-blue-600" /> @...iiitp.ac.in Verified
            </span>
            <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-gray-200/80 shadow-2xs">
              <MapPin className="w-4 h-4 text-emerald-600" /> IIIT Pune Meetup Spots
            </span>
            <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-gray-200/80 shadow-2xs">
              <Zap className="w-4 h-4 text-amber-500" /> Instant Real-time Chat
            </span>
          </div>
        </div>
      </div>

      {/* Main Marketplace Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        
        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-6">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-black text-white shadow-md'
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Filter and Sort Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <SlidersHorizontal className="w-4 h-4 text-gray-400" />
            <span>Showing <strong>{products.length}</strong> items available</span>
            {selectedCategory !== 'All' && (
              <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md text-[11px] font-bold">
                in {selectedCategory}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Condition Filter */}
            <select
              value={selectedCondition}
              onChange={(e) => setSelectedCondition(e.target.value)}
              className="bg-gray-50 border border-gray-200 text-gray-800 text-xs rounded-xl px-3 py-1.5 focus:bg-white focus:outline-none focus:ring-1 focus:ring-black font-medium"
            >
              <option value="All">All Conditions</option>
              <option value="Brand New">Brand New</option>
              <option value="Like New">Like New</option>
              <option value="Used (Good)">Used (Good)</option>
              <option value="Used">Used</option>
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-50 border border-gray-200 text-gray-800 text-xs rounded-xl px-3 py-1.5 focus:bg-white focus:outline-none focus:ring-1 focus:ring-black font-medium"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 h-80 animate-pulse p-4 flex flex-col justify-between">
                <div className="bg-gray-200 h-44 rounded-xl w-full"></div>
                <div className="space-y-2 mt-4">
                  <div className="bg-gray-200 h-4 rounded w-1/3"></div>
                  <div className="bg-gray-200 h-5 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 max-w-lg mx-auto shadow-sm my-8">
            <span className="text-4xl block mb-3">🔍</span>
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              No matching listings found
            </h3>
            <p className="text-xs text-gray-500 mb-5">
              Try adjusting your search terms or filter to find what you're looking for, or be the first to list one!
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedCondition('All');
              }}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 mr-4"
            >
              Reset Filters
            </button>
            <button
              onClick={() => setIsListItemModalOpen(true)}
              className="bg-black hover:bg-gray-800 text-white px-5 py-2.5 rounded-full text-xs font-bold shadow transition-colors"
            >
              + List an Item
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((item) => (
              <ProductCard
                key={item._id}
                product={item}
                currentUserId={currentUser?._id || currentUser?.id}
                onViewDetails={(prod) => setSelectedProductForDetail(prod)}
                onQuickChat={(prod) => handleStartChat(prod)}
              />
            ))}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16 py-8 px-4 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-semibold text-gray-700">
            Student Marketplace System • Designed for Campus Buy & Sell
          </p>
          <div className="flex items-center gap-4 text-gray-400">
            <span>Verified Student Access Only</span>
            <span>•</span>
            <span>Real-time Socket.io Chat</span>
            <span>•</span>
            <span>Community Trust Ratings</span>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProductForDetail}
        currentUserId={currentUser?._id || currentUser?.id}
        onClose={() => setSelectedProductForDetail(null)}
        onStartChat={handleStartChat}
        onOpenReview={handleOpenReview}
      />

      {/* List an Item Modal */}
      <ListItemModal
        isOpen={isListItemModalOpen}
        onClose={() => setIsListItemModalOpen(false)}
        onProductCreated={(newProduct) => {
          setProducts([newProduct, ...products]);
        }}
      />

      {/* In-App Real-time Chat Drawer */}
      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        activeProduct={chatProduct}
        otherUser={chatOtherUser}
        currentUser={currentUser}
      />

      {/* Review Modal */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        targetSeller={targetSellerForReview}
        onReviewSubmitted={({ review, newAverage }) => {
          // Update product seller rating locally if matching
          setProducts((prev) =>
            prev.map((p) => {
              if (p.seller?._id === targetSellerForReview?._id) {
                return {
                  ...p,
                  seller: { ...p.seller, rating: newAverage }
                };
              }
              return p;
            })
          );
        }}
      />

    </div>
  );
};

export default Dashboard;