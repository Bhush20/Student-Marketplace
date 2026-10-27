import React from 'react';
import { 
  X, 
  ShieldCheck, 
  Star, 
  MapPin, 
  MessageSquare, 
  AlertCircle,
  Calendar
} from 'lucide-react';

const ProductDetailModal = ({ 
  product, 
  onClose, 
  onStartChat, 
  onOpenReview, 
  currentUserId 
}) => {
  if (!product) return null;

  const isOwner = currentUserId && product.seller?._id === currentUserId;
  const isSold = product.status === 'sold';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div 
        className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl relative border border-gray-100 flex flex-col md:flex-row max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-gray-500 hover:text-black shadow transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image Panel */}
        <div className="md:w-1/2 bg-gray-100 relative min-h-[280px] md:min-h-full flex items-center justify-center overflow-hidden">
          {product.image ? (
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-gray-400 text-sm font-semibold flex flex-col items-center gap-2">
              <span className="text-4xl">📦</span>
              <span>No Image Available</span>
            </div>
          )}

          {/* Condition & Status Floating Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            <span className="bg-white/90 backdrop-blur-md text-gray-900 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
              {product.condition}
            </span>
            <span className="bg-black/70 backdrop-blur-md text-white text-[11px] font-semibold px-3 py-0.5 rounded-full shadow-sm">
              {product.category}
            </span>
          </div>

          {isSold && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-xs">
              <span className="bg-red-600 text-white font-black text-lg px-6 py-2 rounded-xl rotate-[-8deg] shadow-2xl uppercase tracking-wider">
                ITEM SOLD
              </span>
            </div>
          )}
        </div>

        {/* Product Details Panel */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            
            {/* Price Header */}
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-3xl font-black text-gray-900 tracking-tight">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(product.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
              </span>
            </div>

            {/* Title */}
            <h2 className="text-xl font-extrabold text-gray-900 leading-snug mb-3">
              {product.title}
            </h2>

            {/* Meetup Location */}
            <div className="flex items-center gap-2 text-xs font-medium text-gray-600 bg-gray-50 border border-gray-100 p-2.5 rounded-xl mb-4">
              <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Campus Meetup: <strong>{product.campusLocation || 'Campus Library / Canteen'}</strong></span>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                Description
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50/50 p-3 rounded-xl border border-gray-100/80">
                {product.description}
              </p>
            </div>

            {/* Campus Safety Reminder Box */}
            <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 mb-6 text-xs text-blue-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Campus Safety Rule:</span>
                Always inspect the item in person in daylight at public spots like the college library or student canteen.
              </div>
            </div>

            {/* Seller Information Card */}
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200/80 mb-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-sm flex items-center justify-center shadow-sm">
                    {product.seller?.name ? product.seller.name.charAt(0).toUpperCase() : 'S'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1 font-bold text-sm text-gray-900">
                      {product.seller?.name || 'Verified Student'}
                      {product.seller?.isVerified && (
                        <ShieldCheck className="w-4 h-4 text-blue-600" title="Verified Campus Student" />
                      )}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-gray-400" />
                      {product.seller?.college || 'Registered College'}
                    </div>
                  </div>
                </div>

                {/* Rating Badge */}
                <div className="text-right">
                  <div className="flex items-center gap-1 text-amber-500 font-extrabold text-sm justify-end">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span>{product.seller?.rating || '5.0'}</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-medium">Campus Rating</span>
                </div>
              </div>

              {/* Rate Seller Trigger */}
              {!isOwner && (
                <button
                  onClick={() => onOpenReview(product.seller)}
                  className="w-full text-center text-xs font-semibold text-indigo-600 hover:text-indigo-800 pt-1 block"
                >
                  ★ Leave a review for {product.seller?.name}
                </button>
              )}
            </div>

          </div>

          {/* Action Buttons */}
          <div className="pt-2">
            <button
              onClick={() => onStartChat(product)}
              disabled={isOwner || isSold}
              className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all ${
                isOwner
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                  : isSold
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                  : 'bg-black text-white hover:bg-gray-800 active:scale-98'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              {isOwner ? 'This is Your Listing' : isSold ? 'Item Already Sold' : 'Chat & Negotiate with Seller'}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ProductDetailModal;
