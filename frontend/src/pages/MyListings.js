import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Star, 
  Trash2, 
  CheckCircle, 
  RefreshCw, 
  PlusCircle, 
  Package,
  MapPin
} from 'lucide-react';
import ListItemModal from '../components/ListItemModal';

const API_BASE = `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api`;

const MyListings = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [myProducts, setMyProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isListItemModalOpen, setIsListItemModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const fetchUserDataAndListings = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      // 1. Fetch user profile
      const userRes = await fetch(`${API_BASE}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (userRes.ok) {
        const userData = await userRes.json();
        setUser(userData);
      }

      // 2. Fetch user's listings
      const prodRes = await fetch(`${API_BASE}/products/user/my-listings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setMyProducts(prodData);
      }
    } catch (err) {
      console.error('Error fetching profile and listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDataAndListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Toggle Sold / Available
  const handleToggleStatus = async (productId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/products/${productId}/status`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const updated = await res.json();
        setMyProducts((prev) =>
          prev.map((p) => (p._id === productId ? updated : p))
        );
        setStatusMessage('Listing status updated successfully!');
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      console.error('Error toggling status:', err);
    }
  };

  // Delete listing
  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to remove this listing?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMyProducts((prev) => prev.filter((p) => p._id !== productId));
        setStatusMessage('Listing removed successfully.');
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  const activeCount = myProducts.filter((p) => p.status !== 'sold').length;
  const soldCount = myProducts.filter((p) => p.status === 'sold').length;

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900">
      
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Marketplace
          </Link>
          <button
            onClick={() => setIsListItemModalOpen(true)}
            className="bg-black hover:bg-gray-800 text-white text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Post New Item
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Status Toast */}
        {statusMessage && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-xs">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            {statusMessage}
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-black text-2xl flex items-center justify-center shadow-md">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'B'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                  {user?.name || 'Bhushan Jadhav'}
                </h1>
                {user?.isVerified && (
                  <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-blue-200 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Student
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-500 mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  {user?.college || 'Indian Institute of Information Technology, Pune (IIIT Pune)'}
                </span>
                <span>•</span>
                <span>MIS / ID: <strong>{user?.studentId || '112415084'}</strong></span>
                <span>•</span>
                <span>{user?.email}</span>
              </div>
            </div>
          </div>

          {/* User Stats Box */}
          <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100 self-stretch md:self-auto justify-around">
            <div className="text-center px-3">
              <span className="block text-xl font-black text-gray-900">{activeCount}</span>
              <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Active</span>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center px-3">
              <span className="block text-xl font-black text-emerald-600">{soldCount}</span>
              <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Sold</span>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center px-3">
              <div className="flex items-center justify-center gap-1 text-xl font-black text-amber-500">
                <Star className="w-4 h-4 fill-amber-400" />
                {user?.rating || '4.9'}
              </div>
              <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Rating</span>
            </div>
          </div>
        </div>

        {/* My Listings Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-600" />
              Manage Your Listings
            </h2>
            <span className="text-xs text-gray-500 font-semibold">
              Total {myProducts.length} items
            </span>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400 text-sm">
              Loading your listings...
            </div>
          ) : myProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-gray-800 mb-1">
                You haven't posted any items yet!
              </h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                Have used textbooks, an old cycle, or dorm gadgets? Turn them into cash within your campus community!
              </p>
              <button
                onClick={() => setIsListItemModalOpen(true)}
                className="bg-black text-white px-5 py-2.5 rounded-full text-xs font-bold shadow hover:bg-gray-800 transition-colors"
              >
                + Post Your First Item
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myProducts.map((item) => (
                <div
                  key={item._id}
                  className={`bg-white rounded-2xl p-4 border transition-all shadow-xs flex gap-4 ${
                    item.status === 'sold'
                      ? 'border-gray-200 bg-gray-50/60 opacity-80'
                      : 'border-gray-200 hover:shadow-md'
                  }`}
                >
                  {/* Photo */}
                  <div className="w-24 h-24 rounded-xl bg-gray-100 overflow-hidden relative shrink-0 border border-gray-100">
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">📦</div>
                    )}
                    {item.status === 'sold' && (
                      <div className="absolute inset-0 bg-red-600/80 flex items-center justify-center text-white font-black text-[10px] tracking-wider uppercase">
                        SOLD
                      </div>
                    )}
                  </div>

                  {/* Details & Actions */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{item.title}</h4>
                        <span className="text-sm font-black text-gray-900 shrink-0">₹{item.price}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500">
                        <span className="bg-gray-100 px-2 py-0.5 rounded font-medium">{item.category}</span>
                        <span>•</span>
                        <span>{item.condition}</span>
                      </div>
                    </div>

                    {/* Status & Delete Toolbar */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 mt-2">
                      <button
                        onClick={() => handleToggleStatus(item._id)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-colors ${
                          item.status === 'sold'
                            ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" />
                        {item.status === 'sold' ? 'Mark Available' : 'Mark as Sold'}
                      </button>

                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

      {/* List Item Modal */}
      <ListItemModal
        isOpen={isListItemModalOpen}
        onClose={() => setIsListItemModalOpen(false)}
        onProductCreated={(newProd) => {
          setMyProducts([newProd, ...myProducts]);
          setStatusMessage('Item listed successfully! 🎉');
          setTimeout(() => setStatusMessage(''), 3000);
        }}
      />

    </div>
  );
};

export default MyListings;
