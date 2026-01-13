import React from 'react';
import { Link } from 'react-router-dom';
import VintroLogo from './VintroLogo';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-100 pt-16 pb-10 font-sans text-[#333333]">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Cột 1: Thông tin liên hệ */}
          <div className="space-y-3">
            <Link to="/" className="inline-block mb-4">
               {/* Sử dụng Logo hiện tại nhưng chỉnh màu đỏ/cam nếu cần thiết để giống ảnh, ở đây giữ nguyên style logo gốc */}
               <VintroLogo className="h-10" />
            </Link>
            
            <p className="text-sm">Điện thoại: 090 143 44 78</p>
            <p className="text-sm">Email: reetrovn@gmail.com</p>
            
            <div className="mt-4">
              <p className="text-sm font-bold uppercase">HỘ KINH DOANH THỜI TRANG REETRO</p>
              <p className="text-sm mt-1">MST: 8395016057</p>
            </div>

            <p className="text-sm leading-relaxed">
              Địa chỉ: 281/15/8 Lê Văn Sỹ, phường 1, Tân Bình, TP.HCM.
            </p>
            
            {/* Badge Bộ Công Thương (Placeholder) */}
            <div className="mt-4">
              <img 
                src="http://online.gov.vn/Content/EndUser/LogoCCDVSaleNoti/logoSaleNoti.png" 
                alt="Đã thông báo Bộ Công Thương" 
                className="w-32 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'; // Ẩn nếu ảnh lỗi
                }}
              />
            </div>
          </div>

          {/* Cột 2: Chính sách */}
          <div>
            <h4 className="font-bold text-sm uppercase mb-6 tracking-wide text-[#333]">CHÍNH SÁCH & QUY ĐỊNH</h4>
            <ul className="space-y-3 text-sm text-[#333]">
              <li><a href="#" className="hover:text-retroRed transition-colors">Điều khoản và điều kiện</a></li>
              <li><a href="#" className="hover:text-retroRed transition-colors">Chính sách bảo mật</a></li>
              <li><a href="#" className="hover:text-retroRed transition-colors">Hướng dẫn mua hàng</a></li>
              <li><a href="#" className="hover:text-retroRed transition-colors">Hình thức thanh toán</a></li>
              <li><a href="#" className="hover:text-retroRed transition-colors">Chính sách vận chuyển</a></li>
              <li><a href="#" className="hover:text-retroRed transition-colors">Bảo hành & đổi trả hàng</a></li>
            </ul>
          </div>

          {/* Cột 3: Liên kết hữu ích */}
          <div>
            <h4 className="font-bold text-sm uppercase mb-6 tracking-wide text-[#333]">LIÊN KẾT HỮU ÍCH</h4>
            <ul className="space-y-3 text-sm text-[#333]">
              <li><Link to="/about" className="hover:text-retroRed transition-colors">Giới thiệu</Link></li>
              <li><Link to="/account" className="hover:text-retroRed transition-colors">Tài khoản</Link></li>
              <li><Link to="/checkout" className="hover:text-retroRed transition-colors">Thanh toán</Link></li>
              <li><Link to="/order-check" className="hover:text-retroRed transition-colors">Kiểm tra đơn hàng</Link></li>
              <li><Link to="/contact" className="hover:text-retroRed transition-colors">Liên hệ</Link></li>
            </ul>
          </div>

          {/* Cột 4: Đăng ký nhận tin */}
          <div>
            <h4 className="font-bold text-sm uppercase mb-6 tracking-wide text-[#333]">ĐĂNG KÝ NHẬN TIN</h4>
            <p className="text-sm text-[#333] mb-4 leading-relaxed">
              Đăng ký để nhận những thông tin mới nhất từ chúng tôi
            </p>
            <form className="flex flex-col gap-3">
              <input 
                type="email" 
                placeholder="Nhập email của bạn" 
                className="w-full bg-[#F5F5F5] text-sm px-4 py-3 rounded-full border border-transparent focus:outline-none focus:border-gray-300 placeholder-gray-400"
              />
              <button 
                type="button" 
                className="w-fit bg-[#C0392B] hover:bg-[#a93226] text-white text-xs font-bold uppercase px-8 py-3 rounded-full transition-colors tracking-wider"
              >
                Đăng ký
              </button>
            </form>
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;