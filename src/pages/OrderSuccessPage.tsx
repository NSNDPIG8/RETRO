
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, ShoppingBag, ArrowRight, Package, Calendar, MapPin } from 'lucide-react';
import ReetroLogo from '../components/VintroLogo';

const OrderSuccessPage: React.FC = () => {
  const location = useLocation();
  const [orderDate] = useState(new Date().toLocaleDateString('vi-VN'));
  
  // Try to get some info from location state if passed
  const orderInfo = location.state || {};

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white min-h-screen pt-32 pb-24 font-sans text-[#1A1A1A] overflow-hidden">
      {/* Background Decorative Element */}
      <div className="fixed -top-24 -right-24 w-96 h-96 bg-retroRed/5 rounded-full blur-3xl -z-10"></div>
      <div className="fixed -bottom-24 -left-24 w-96 h-96 bg-mustard/5 rounded-full blur-3xl -z-10"></div>

      <div className="container mx-auto px-6 max-w-2xl text-center">
        {/* Success Icon Animation */}
        <div className="mb-10 relative inline-block">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center border border-green-100 shadow-sm animate-fade-in">
            <Check size={48} className="text-green-600 animate-bounce" />
          </div>
          {/* Decorative Sparks */}
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-mustard rounded-full animate-ping"></div>
        </div>

        <div className="animate-slide-up">
          <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-gray-400 block mb-4">Confirmed</span>
          <h1 className="text-4xl md:text-6xl font-display font-black uppercase tracking-tighter text-navy mb-6 leading-tight">
            Thank You <br/> For Your Order
          </h1>
          <div className="w-16 h-1 bg-black mx-auto mb-8"></div>
          
          <p className="text-gray-500 font-serif italic text-lg mb-12 max-w-md mx-auto leading-relaxed">
            Đơn hàng của bạn đã được hệ thống Reetro tiếp nhận thành công. Chúng mình sẽ sớm liên hệ để xác nhận và giao đến bạn.
          </p>

          {/* Minimalist Order Summary Card */}
          <div className="bg-[#FAFAFA] border border-gray-100 p-8 rounded-sm mb-12 text-left shadow-sm">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 border-b border-gray-200 pb-3 mb-6">Chi tiết đơn hàng</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6">
              <div className="flex items-start gap-3">
                <Calendar size={16} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-[9px] font-bold uppercase text-gray-400 tracking-widest mb-1">Ngày đặt hàng</p>
                  <p className="text-xs font-bold text-navy">{orderDate}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Package size={16} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-[9px] font-bold uppercase text-gray-400 tracking-widest mb-1">Trạng thái</p>
                  <p className="text-xs font-bold text-green-600 uppercase">Đang xử lý</p>
                </div>
              </div>
              <div className="col-span-full flex items-start gap-3">
                <MapPin size={16} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-[9px] font-bold uppercase text-gray-400 tracking-widest mb-1">Giao hàng tới</p>
                  <p className="text-xs font-bold text-navy">Địa chỉ đã lưu trong đơn hàng của bạn</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-stretch">
            <Link 
              to="/account" 
              className="bg-black text-white px-10 py-5 text-[11px] font-bold uppercase tracking-[0.3em] hover:bg-retroRed transition-all duration-300 flex items-center justify-center gap-3 shadow-xl shadow-gray-200"
            >
              Xem đơn hàng của tôi <ArrowRight size={16} />
            </Link>
            <Link 
              to="/shop" 
              className="bg-white border-2 border-black text-black px-10 py-5 text-[11px] font-bold uppercase tracking-[0.3em] hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center gap-3"
            >
              <ShoppingBag size={16} /> Tiếp tục mua sắm
            </Link>
          </div>
          
          <div className="mt-16 pt-8 border-t border-gray-100 flex flex-col items-center gap-4">
            <ReetroLogo className="h-8 opacity-20 grayscale" />
            <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest">Reetro Vintage Editorial Fashion © 2024</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
