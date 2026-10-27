import React from 'react';
import { ShieldCheck, Star, MapPin, MessageSquare, Eye } from 'lucide-react';

const ProductCard = ({ product, onViewDetails, onQuickChat, currentUserId }) => {
  const isOwner = currentUserId && product.seller?._id === currentUserId;
  const isSold = product.status === 'sold';

  // Condition Badge Styling
  const getConditionStyle = (cond) => {
    switch (cond) {
      case 'Brand New':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Like New':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden group">
      
      {/* Image Container */}
      <div 
        onClick={() => onViewDetails(product)}
        className="relative h-48 sm:h-52 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="text-gray-400 text-sm font-medium flex flex-col items-center gap-1">
            <span>📦</span>
            <span>No Image Uploaded</span>
          </div>
        )}

        {/* Condition Tag */}
        <span className={`absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full border shadow-sm backdrop-blur-md ${getConditionStyle(product.condition)}`}>
          {product.condition}
        </span>

        {/* Sold Watermark Badge */}
        {isSold && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-red-600 text-white font-extrabold text-sm tracking-wider uppercase px-4 py-1.5 rounded-lg rotate-[-8deg] shadow-lg">
              SOLD OUT
            </span>
          </div>
        )}

        {/* Category Pill */}
        <span className="absolute bottom-3 right-3 text-[10px] uppercase font-bold tracking-wider bg-black/70 text-white px-2.5 py-0.5 rounded-md backdrop-blur-sm">
          {product.category}
        </span>
      </div>

      {/* Product Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Price & Views */}
          <div className="flex items-center justify-between mb-1.5">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              ₹{product.price.toLocaleString('en-IN')}
            </div>
            {product.views > 0 && (
              <span className="text-[11px] text-gray-400 flex items-center gap-1 font-medium">
                <Eye className="w-3 h-3" /> {product.views}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 
            onClick={() => onViewDetails(product)}
            className="text-base font-bold text-gray-800 line-clamp-1 hover:text-indigo-600 cursor-pointer transition-colors"
            title={product.title}
          >
            {product.title}
          </h3>

          {/* Campus Meeting Spot */}
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{product.campusLocation || 'Campus Meeting Spot'}</span>
          </p>
        </div>

        {/* Seller Info & Action Bar */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
            <div className="flex items-center gap-1.5 truncate max-w-[170px]">
              <span className="font-semibold text-gray-900 truncate">
                {product.seller?.name || 'Verified Senior'}
              </span>
              {product.seller?.isVerified && (
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" title="Verified College Student" />
              )}
            </div>

            {/* Seller Star Rating */}
            <div className="flex items-center gap-1 text-amber-500 font-bold shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span>{product.seller?.rating || '5.0'}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onViewDetails(product)}
              className="w-full py-2 px-3 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              Details
            </button>
            <button
              onClick={() => onQuickChat(product)}
              disabled={isOwner || isSold}
              className={`w-full py-2 px-3 text-xs font-semibold rounded-xl flex items-center justify-center gap-1 transition-all ${
                isOwner
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : isSold
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-black text-white hover:bg-gray-800 shadow-sm active:scale-95'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {isOwner ? 'My Item' : isSold ? 'Sold' : 'Chat'}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};

export default ProductCard;
