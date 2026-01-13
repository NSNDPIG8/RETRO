
import React from 'react';
import { X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

const CartDrawer: React.FC = () => {
  const { cartItems, isCartOpen, openCart, closeCart, removeFromCart, cartTotal, toggleCart } = useCart();
  console.log(cartItems)
  if (!isCartOpen) return null;

  return (
    <div
      onMouseEnter={openCart}
      onMouseLeave={closeCart}
      className="fixed top-[83px] right-4 md:right-12 lg:right-20 z-50 w-[340px] bg-white shadow-[0_4px_30px_rgba(0,0,0,0.1)] animate-fade-in"
    >
        {/* Triangle Pointer */}
        <div className="absolute -top-2 right-6 w-4 h-4 bg-white transform rotate-45 border-t border-l border-gray-100"></div>

        <div className="relative bg-white border border-gray-100">
          {cartItems.length === 0 ? (
            /* Empty State matching the reference image */
            <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
              <p className="text-[#999999] text-sm mb-4">Chưa có sản phẩm trong giỏ hàng.</p>
              <Link
                to="/shop" 
                onClick={closeCart}
                className="text-xs font-bold uppercase tracking-widest text-[#F05A28] hover:text-[#d14010] transition-colors"
              >
                TIẾP TỤC MUA SẮM
              </Link>
            </div>
          ) : (
            <div className="p-6">
              {/* Items List */}
              <ul className="max-h-[300px] overflow-y-auto mb-6 space-y-5 custom-scrollbar">
                {cartItems.map((item) => (
                  <li key={`${item.id}-${item.selectedSize}`} className="flex gap-4 relative group">
                    {/* Image */}
                    <div className="w-16 h-16 flex-shrink-0 border border-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"  
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col justify-center">
                       <div className="flex justify-between items-start mb-1">
                          <h4 className="text-sm font-bold text-[#333] line-clamp-1 pr-6">
                            {item.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id, item.selectedSize)}
                            className="text-gray-300 hover:text-retroRed transition-colors absolute top-0 right-0"
                          >
                            <X size={14} />
                          </button>
                       </div>
                       
                       <div className="text-sm">
                          <span className="text-gray-500 font-medium">{item.quantity}</span>
                          <span className="mx-2 text-gray-400 text-xs">x</span>
                          <span className="font-bold text-[#333]">{item.price.toLocaleString()}đ</span>
                       </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Footer */}
              <div className="border-t border-gray-100 pt-5">
                <div className="flex justify-between items-end mb-5">
                  <span className="text-sm font-bold text-gray-500 uppercase tracking-tight">Tổng số phụ:</span>
                  <span className="text-lg font-bold text-[#333]">{cartTotal.toLocaleString()}đ</span>
                </div>

                <div className="flex flex-col gap-3">
                  <Link
                    to="/cart"
                    onClick={closeCart}
                    className="w-full bg-[#333333] hover:bg-black text-white py-3 text-xs font-bold uppercase text-center transition-colors tracking-wider"
                  >
                    Xem giỏ hàng
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeCart}
                    className="w-full bg-[#F05A28] hover:bg-[#d14010] text-white py-3 text-xs font-bold uppercase text-center transition-colors tracking-wider"
                  >
                    Thanh toán
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
    </div>
  );
};

export default CartDrawer;
import { TrendingUp, ChevronRight, ArrowRight } from 'lucide-react';