
import React from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../redux/hooks';
import { removeFromCart, updateQuantity, selectCartTotal } from '../redux/slices/cartSlice';
import { X, Plus, Minus, Tag, ShoppingBag } from 'lucide-react';

const CartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const cartTotal = useAppSelector(selectCartTotal);

  const handleRemove = (productId: number | string, size: string) => {
    dispatch(removeFromCart({ productId, size }));
  };

  const handleUpdateQuantity = (productId: number | string, size: string, quantity: number) => {
    if (quantity < 1) return;
    dispatch(updateQuantity({ productId, size, quantity }));
  };

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-48 text-center animate-fade-in font-montserrat">
        <div className="max-w-md mx-auto text-center">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <ShoppingBag size={40} className="text-gray-200" />
          </div>

          {/* Tiêu đề: Sử dụng Montserrat, Bold, Uppercase và Tracking rộng */}
          <h2 className="font-['Montserrat'] text-2xl md:text-3xl font-black mb-4 uppercase tracking-[0.2em] text-[#1A1A1A] leading-tight">
            Giỏ hàng rỗng
          </h2>
          {/* Nội dung: Sử dụng Inter hoặc Sans mặc định, font-medium, màu xám nhẹ */}
                <p className="text-gray-400 mb-10 font-medium">Có vẻ như bạn chưa chọn được món đồ ưng ý nào cho mình.</p>
          <Link
            to="/shop"
            className="inline-block bg-[#CC0000] text-white px-10 py-4 text-[10px] font-bold uppercase tracking-[0.25em] hover:bg-[#AA0000] transition-all duration-300 shadow-lg"
          >
            Quay lại cửa hàng
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pt-32 pb-24 font-montserrat text-[#1A1A1A]">
      <div className="container mx-auto px-4 lg:px-8 max-w-7xl">

        <div className="flex flex-col lg:flex-row gap-8">

          {/* LEFT: Product Table Area */}
          <div className="lg:w-2/3">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="py-4 text-[13px] font-black uppercase text-gray-400 tracking-wider">Sản phẩm</th>
                    <th className="py-4 text-[13px] font-black uppercase text-gray-400 tracking-wider text-center">Giá</th>
                    <th className="py-4 text-[13px] font-black uppercase text-gray-400 tracking-wider text-center">Số lượng</th>
                    <th className="py-4 text-[13px] font-black uppercase text-gray-400 tracking-wider text-right">Tạm tính</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {cartItems.map((item) => (
                    <tr key={`${item.id}-${item.selectedSize}`} className="group">
                      <td className="py-8">
                        <div className="flex items-center gap-6">
                          <button
                            onClick={() => handleRemove(item.id, item.selectedSize)}
                            className="w-6 h-6 border border-gray-200 rounded-full flex items-center justify-center text-gray-300 hover:text-red-500 hover:border-red-500 transition-all"
                          >
                            <X size={12} strokeWidth={3} />
                          </button>
                          <Link to={`/product/${item.id}`} className="w-20 h-24 flex-shrink-0 bg-gray-50 border border-gray-100 overflow-hidden">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </Link>
                          <Link to={`/product/${item.id}`} className="text-sm font-bold text-[#1A1A1A] hover:text-retroOrange transition-colors">
                            {item.name} - {item.selectedSize}
                          </Link>
                        </div>
                      </td>
                      <td className="py-8 text-center text-sm font-black">
                        {item.price.toLocaleString()}đ
                      </td>
                      <td className="py-8 text-center">
                        <div className="inline-flex border border-gray-200 h-11">
                          <div className="w-10 flex items-center justify-center text-sm font-bold border-r border-gray-200">
                            {item.quantity}
                          </div>
                          <div className="flex flex-col w-8 h-full">
                            <button
                              onClick={() => handleUpdateQuantity(item.id, item.selectedSize, item.quantity + 1)}
                              className="flex-1 border-b border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-black transition-colors"
                            >
                              <Plus size={10} strokeWidth={3} />
                            </button>
                            <button
                              onClick={() => handleUpdateQuantity(item.id, item.selectedSize, item.quantity - 1)}
                              className="flex-1 flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-black transition-colors"
                            >
                              <Minus size={10} strokeWidth={3} />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="py-8 text-right text-sm font-black">
                        {(item.price * item.quantity).toLocaleString()}đ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Actions Below Table */}
            <div className="mt-8 flex flex-col sm:flex-row justify-between gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center border-2 border-black px-6 py-2.5 text-[11px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all"
              >
                ← Tiếp tục xem sản phẩm
              </Link>
              <button
                className="bg-[#777777] text-white px-8 py-2.5 text-[11px] font-black uppercase tracking-widest hover:bg-[#555555] transition-all"
              >
                Cập nhật giỏ hàng
              </button>
            </div>
          </div>

          {/* RIGHT: Order Summary Area */}
          <div className="lg:w-1/3">
            <div className="border border-gray-100 p-8 rounded-sm">
              <h3 className="text-sm font-black uppercase tracking-widest border-b-2 border-gray-100 pb-3 mb-6">CỘNG GIỎ HÀNG</h3>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-4">
                  <span className="font-bold text-gray-500">Tạm tính</span>
                  <span className="font-black">{cartTotal.toLocaleString()}đ</span>
                </div>

                <div className="flex flex-col text-sm border-b border-gray-50 pb-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-500">Giao hàng</span>
                    <span className="text-[11px] text-gray-400 text-right italic font-medium">Chi phí vận chuyển được tính trong quá trình thanh toán.</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="font-bold text-gray-500">Tổng</span>
                  <span className="text-lg font-black">{cartTotal.toLocaleString()}đ</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="block w-full bg-[#F05A28] text-white py-4 text-xs font-black uppercase text-center tracking-widest hover:bg-[#d14b1c] transition-all shadow-md"
              >
                TIẾN HÀNH THANH TOÁN
              </Link>

              {/* Promo Code Section */}
              <div className="mt-10 pt-8 border-t border-gray-100">
                <div className="flex items-center gap-2 mb-6">
                  <Tag size={16} className="text-gray-400" />
                  <span className="text-[12px] font-black uppercase tracking-widest">Mã ưu đãi</span>
                </div>
                <div className="flex flex-col gap-4">
                  <input
                    type="text"
                    placeholder="Mã ưu đãi"
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-gray-400 placeholder-gray-300"
                  />
                  <button className="w-full border-2 border-gray-100 py-3 text-[11px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all">
                    Áp dụng
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CartPage;
