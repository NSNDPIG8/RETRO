
import React, { useState, useEffect, useRef } from 'react';
import { X, Search, TrendingUp, ArrowRight, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from '../context/CartContext';
import { mockApi } from '../utils/mockApi';
import { Product } from '../AuthPage/types';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const TRENDING_KEYWORDS = ["Denim", "Cargo", "Áo sơ mi", "Túi Tote", "Jacket"];

const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [allProducts, setAllProducts] = useState<Product[]>([]); // State lưu trữ tất cả sản phẩm từ API
  const [isLoading, setIsLoading] = useState(false); // Trạng thái đang tải
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus vào input và tải dữ liệu khi mở overlay
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);

      // Hàm tải danh sách sản phẩm để tìm kiếm
      const fetchProducts = async () => {
         // Chỉ tải nếu chưa có dữ liệu để tối ưu hiệu năng
         if (allProducts.length === 0) {
             setIsLoading(true);
             try {
                 const data = await mockApi.getAllProducts();
                 setAllProducts(data);
             } catch(e) {
                 console.error("Lỗi khi tải dữ liệu tìm kiếm", e);
             } finally {
                 setIsLoading(false);
             }
         }
      };

      fetchProducts();
    }
  }, [isOpen]);

  // Xử lý phím ESC để đóng
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  // Lọc sản phẩm dựa trên từ khóa tìm kiếm (Client-side filtering)
  const filteredProducts = query.length > 0
    ? allProducts.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-4 md:pt-24 px-4">
      {/* Lớp nền mờ (Backdrop) */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
      ></div>

      {/* Modal Tìm kiếm */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-up ring-1 ring-black/5">
        
        {/* Header: Khu vực nhập liệu */}
        <div className="flex items-center gap-4 px-6 py-5 border-b border-gray-100">
          <Search className="text-gray-400" size={24} strokeWidth={2} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Tìm kiếm sản phẩm, danh mục..."
            className="flex-1 text-lg font-medium text-navy placeholder-gray-400 focus:outline-none bg-transparent"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query ? (
            <button 
                onClick={() => setQuery('')}
                className="text-gray-400 hover:text-black transition-colors"
            >
                <X size={20} />
            </button>
          ) : (
             <button 
                onClick={onClose}
                className="px-2 py-1 text-xs font-bold uppercase tracking-wider text-gray-400 border border-gray-200 rounded-md hover:border-black hover:text-black transition-colors"
             >
                ESC
             </button>
          )}
        </div>

        {/* Body: Kết quả hoặc Gợi ý */}
        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar bg-[#FAFAFA]">
          
          {isLoading && query.length > 0 ? (
               /* Hiển thị Loading khi đang tìm kiếm và tải dữ liệu */
               <div className="p-12 flex justify-center">
                   <Loader2 className="animate-spin text-retroRed" />
               </div>
          ) : query.length === 0 ? (
            /* Trạng thái trống: Hiển thị Xu hướng */
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                <TrendingUp size={14} /> Xu hướng tìm kiếm
              </div>
              <div className="flex flex-wrap gap-2">
                {TRENDING_KEYWORDS.map(keyword => (
                  <button
                    key={keyword}
                    onClick={() => setQuery(keyword)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:border-retroRed hover:text-retroRed transition-all shadow-sm"
                  >
                    {keyword}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Trạng thái hiển thị kết quả */
            <div className="p-4">
               {filteredProducts.length > 0 ? (
                 <div className="grid grid-cols-1 gap-2">
                   <p className="px-2 mb-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                      Sản phẩm ({filteredProducts.length})
                   </p>
                   {filteredProducts.map(product => (
                     <Link 
                       key={product.id} 
                       to={`/product/${product.id}`}
                       onClick={onClose}
                       className="group flex items-center gap-4 p-3 bg-white rounded-xl border border-gray-100 hover:border-retroRed/30 hover:shadow-md transition-all duration-200"
                     >
                       <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                       </div>
                       
                       <div className="flex-1">
                         <h4 className="font-bold text-sm text-navy group-hover:text-retroRed transition-colors line-clamp-1">{product.name}</h4>
                         <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm font-medium text-gray-900">{product.price.toLocaleString()}đ</span>
                            {product.originalPrice && (
                                <span className="text-xs text-gray-400 line-through">{product.originalPrice.toLocaleString()}đ</span>
                            )}
                         </div>
                       </div>

                       <div className="pr-2 text-gray-300 group-hover:text-retroRed transition-colors">
                          <ChevronRight size={20} />
                       </div>
                     </Link>
                   ))}
                 </div>
               ) : (
                 <div className="py-12 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                        <Search size={24} />
                    </div>
                    <p className="text-gray-900 font-bold">Không tìm thấy kết quả</p>
                    <p className="text-sm text-gray-500 mt-1">Thử tìm kiếm với từ khóa khác như "Áo", "Quần"...</p>
                 </div>
               )}
            </div>
          )}
        </div>
        
        {/* Footer: Link xem tất cả */}
        {query.length > 0 && filteredProducts.length > 0 && (
             <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 text-center">
                <Link to="/shop" onClick={onClose} className="text-xs font-bold uppercase tracking-widest text-retroRed hover:underline inline-flex items-center gap-1">
                    Xem tất cả sản phẩm <ArrowRight size={12} />
                </Link>
             </div>
        )}

      </div>
    </div>
  );
};

export default SearchOverlay;
