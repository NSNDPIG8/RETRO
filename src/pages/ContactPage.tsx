
import React from 'react';

const ContactPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen pt-32 pb-20 font-sans text-[#333]">
      <div className="container mx-auto px-4 lg:px-12">
        
        {/* Page Title */}
        <h1 className="text-2xl md:text-3xl font-bold uppercase mb-8 md:mb-12">LIÊN HỆ</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20">
          
          {/* LEFT COLUMN: Map & Info */}
          <div>
            {/* Map */}
            <div className="w-full h-[350px] bg-gray-100 mb-8 border border-gray-200">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.325852431694!2d106.66698631533423!3d10.786337261959817!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752ed217366111%3A0x6713916723223011!2zMjgxLzE1LzggxJAuIEzDqiBWxINuIFZỹLCBQaMaw4budbmcgMSwgVMOibiBCw6xuaCwgVGjDoW5oIHBo4buRIEjhu5MgQ2jDrSBNaW5oLCBWaWV0bmFt!5e0!3m2!1sen!2s!4v1679586524123!5m2!1sen!2s" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                title="Vintro Map"
              ></iframe>
            </div>

            {/* Contact Info Header */}
            <h2 className="text-base font-medium uppercase mb-6 border-b border-gray-200 pb-2 text-[#333]">
              THÔNG TIN LIÊN HỆ
            </h2>

            {/* Info Details */}
            <div className="space-y-4 text-sm text-[#333]">
              <h3 className="text-xl font-bold">Vintro</h3>
              
              <div className="space-y-2">
                <p>
                  <span className="font-bold">Địa chỉ:</span> 281/15/8 Lê Văn Sỹ, phường 1, Tân Bình, TP.HCM
                </p>
                <p>
                  <span className="font-bold">Điện thoại:</span> 090 143 44 78
                </p>
                <p>
                  <span className="font-bold">Email:</span> reetrovn@gmail.com
                </p>
                <p>
                  <span className="font-bold">Website:</span> vintro.vn
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Contact Form */}
          <div>
            <h2 className="text-base font-medium uppercase mb-6 border-b border-gray-200 pb-2 text-[#333]">
              FORM LIÊN HỆ
            </h2>

            <form className="space-y-5">
              
              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-[#333] mb-2">Họ Tên*</label>
                <input 
                  type="text" 
                  className="w-full border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:border-black rounded-none bg-white transition-colors"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-[#333] mb-2">Email*</label>
                <input 
                  type="email" 
                  className="w-full border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:border-black rounded-none bg-white transition-colors"
                  required
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-[#333] mb-2">Nội Dung*</label>
                <textarea 
                  rows={6}
                  className="w-full border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:border-black rounded-none resize-none bg-white transition-colors"
                  required
                ></textarea>
              </div>

              {/* Submit Button */}
              <div>
                <button 
                  type="submit" 
                  className="bg-[#C0392B] hover:bg-[#a93226] text-white text-xs font-bold uppercase px-8 py-3 transition-colors tracking-wide rounded-[2px]"
                >
                  GỬI ĐI
                </button>
              </div>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ContactPage;
