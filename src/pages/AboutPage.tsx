
import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Recycle, Clock, ArrowRight } from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen pt-20 font-sans text-[#333]">
      
      {/* 1. SIMPLE HERO - Text focused */}
      <section className="py-20 bg-[#F9F9F9] text-center px-4">
        <h1 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-tight mb-4 text-[#1A1A1A]">
          Về Vintro
        </h1>
        <p className="text-base md:text-lg text-gray-500 font-serif italic max-w-2xl mx-auto">
          "Sống lại những ngày tháng cũ qua từng nếp áo."
        </p>
      </section>

      {/* 2. THE STORY - Clean Layout */}
      <section className="container mx-auto px-6 lg:px-20 py-16">
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
             <div className="relative overflow-hidden group">
                <img 
                  src="https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=1000&auto=format&fit=crop" 
                  alt="Vintro Story" 
                  className="w-full h-[400px] object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-out"
                />
             </div>
          </div>
          <div className="md:w-1/2">
            <h2 className="text-2xl font-bold uppercase mb-6 tracking-wide text-[#1A1A1A]">
              Câu chuyện của chúng tôi
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed text-sm md:text-base text-justify">
              <p>
                Thành lập vào năm 2023, <strong>Vintro</strong> ra đời từ niềm đam mê với phong cách thời trang những năm 90s - thời kỳ hoàng kim của Denim, Workwear và sự phóng khoáng.
              </p>
              <p>
                Chúng tôi không chỉ bán quần áo Secondhand. Chúng tôi tuyển chọn kỹ lưỡng từng món đồ (Hand-picked), xử lý sạch sẽ và trao cho chúng một cuộc đời mới. Tại đây, bạn tìm thấy sự độc bản - những món đồ mà không ai khác có được.
              </p>
              <p>
                Vintro tin vào thời trang bền vững (Sustainable Fashion). Việc tái sử dụng quần áo cũ là cách đơn giản nhất để giảm thiểu rác thải và bảo vệ môi trường, trong khi vẫn giữ được phong cách riêng biệt.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE VALUES - Minimal Grid */}
      <section className="py-16 border-t border-gray-100">
        <div className="container mx-auto px-6 lg:px-12">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="text-center px-4 group">
                 <div className="mx-auto w-12 h-12 flex items-center justify-center text-[#1A1A1A] mb-4 group-hover:scale-110 transition-transform">
                    <Recycle size={28} strokeWidth={1.5} />
                 </div>
                 <h3 className="text-sm font-bold uppercase mb-2">Bền vững</h3>
                 <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                   Thời trang xoay vòng. Chúng tôi kéo dài tuổi thọ của trang phục và cam kết sử dụng bao bì giấy thân thiện môi trường.
                 </p>
              </div>

              <div className="text-center px-4 group">
                 <div className="mx-auto w-12 h-12 flex items-center justify-center text-[#1A1A1A] mb-4 group-hover:scale-110 transition-transform">
                    <Heart size={28} strokeWidth={1.5} />
                 </div>
                 <h3 className="text-sm font-bold uppercase mb-2">Tuyển chọn</h3>
                 <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                   Mỗi sản phẩm đều được kiểm tra kỹ lưỡng về chất lượng (Condition {'>'} 95%)  và giặt ủi thơm tho trước khi lên kệ.
                 </p>
              </div>

              <div className="text-center px-4 group">
                 <div className="mx-auto w-12 h-12 flex items-center justify-center text-[#1A1A1A] mb-4 group-hover:scale-110 transition-transform">
                    <Clock size={28} strokeWidth={1.5} />
                 </div>
                 <h3 className="text-sm font-bold uppercase mb-2">Hoài cổ</h3>
                 <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                   Lưu giữ những giá trị vượt thời gian. Phong cách Vintage mang lại sự cá tính và không bao giờ lỗi mốt.
                 </p>
              </div>
           </div>
        </div>
      </section>

      {/* 4. SIMPLE CTA & LOCATION */}
      <section className="bg-[#1A1A1A] text-white py-16 text-center px-4">
         <h2 className="text-2xl font-display font-bold uppercase mb-4 tracking-wide">
            Ghé thăm cửa hàng
         </h2>
         <p className="text-gray-400 mb-8 text-sm max-w-md mx-auto leading-loose">
            <span className="block text-white font-bold mb-1">Vintro Studio</span>
            281/15/8 Lê Văn Sỹ, Phường 1, Tân Bình, TP.HCM <br/>
            Giờ mở cửa: 10:00 - 21:30 (Mỗi ngày)
         </p>
         <div className="flex justify-center gap-4">
             <Link 
                to="/shop" 
                className="bg-white text-black px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors"
             >
                Xem sản phẩm
             </Link>
             <Link 
                to="/contact" 
                className="border border-white text-white px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
             >
                Liên hệ
             </Link>
         </div>
      </section>

    </div>
  );
};

export default AboutPage;
