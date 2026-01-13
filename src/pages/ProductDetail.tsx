
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppDispatch } from '../redux/hooks';
import { addToCart, setDrawerOpen } from '../redux/slices/cartSlice';
import { 
  Plus, 
  Minus, 
  Loader2, 
  Ruler,
  Maximize2,
  X,
  ChevronDown,
  AlertTriangle,
  PackageCheck
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { mockApi } from '../utils/mockApi';
import { Product } from '../AuthPage/types';

const SizeChartModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white p-6 md:p-10 max-w-2xl w-full relative animate-slide-up" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black">
          <X size={24} />
        </button>
        <div className="text-center mb-8">
            <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-1">SLY®</p>
            <h3 className="text-2xl font-black uppercase tracking-tight">METAL HOODIE SIZE CHART</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-[11px] font-black uppercase tracking-widest text-gray-500">
                <th className="py-4 px-2">SIZE</th>
                <th className="py-4 px-2">CHIỀU CAO</th>
                <th className="py-4 px-2">CÂN NẶNG</th>
              </tr>
            </thead>
            <tbody className="text-sm font-bold">
              <tr className="border-b border-gray-100">
                <td className="py-4 text-retroRed">M</td>
                <td className="py-4 italic text-gray-600">1m45 - 1m65</td>
                <td className="py-4 italic text-gray-600">40kg - 65kg</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-4 text-retroRed">L</td>
                <td className="py-4 italic text-gray-600">1m65 - 1m75</td>
                <td className="py-4 italic text-gray-600">60kg - 75kg</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-4 text-retroRed">XL</td>
                <td className="py-4 italic text-gray-600">1m70 - 1m85</td>
                <td className="py-4 italic text-gray-600">70kg - 85kg</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-[10px] text-gray-400 italic leading-relaxed">
          * Lưu ý: Do chất vải thun cotton nên chiều dài sẽ có độ rút từ 1-2 cm sau khi giặt.<br/>
          - Nếu bạn muốn mặc form Fit thì chọn đúng khoảng chiều cao cân nặng theo bảng size chart.<br/>
          - Nếu bạn muốn mặc form Oversize thì chọn nhỉnh thêm 1 size so với sizechart.
        </p>
      </div>
    </div>
  );
};

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'related' | 'match'>('related');

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await mockApi.getProductDetail(id);
        setProduct(data);
        if (data && data.sizes && data.sizes.length > 0) {
            setSelectedSize(data.sizes[0]);
        }
        const allProducts = await mockApi.getAllProducts();
        setRelatedProducts(allProducts.filter(p => String(p.id) !== String(id)));
      } catch (error) {
        console.error("Failed to fetch product", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    window.scrollTo(0, 0);
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const imgs: string[] = [];
    if (product.image) imgs.push(product.image);
    if (product.images && Array.isArray(product.images)) {
      product.images.forEach(img => { if(img) imgs.push(img); });
    }
    return Array.from(new Set(imgs));
  }, [product]);

  const handleAddToCart = () => {
    if (!product) return;

    if (!selectedSize) {
        alert("Vui lòng chọn kích thước (size) của bạn.");
        return;
    }

    setAddingToCart(true);
    const stockCount = product.countInStock ?? product.stock ?? 0;
    
    if (quantity > stockCount) {
      alert(`Rất tiếc, chỉ còn ${stockCount} sản phẩm trong kho.`);
      setAddingToCart(false);
      return;
    }

    // Thực hiện dispatch ngay lập tức
    dispatch(addToCart({ 
      product, 
      size: selectedSize, 
      quantity 
    }));

    // Reset trạng thái sau một khoảng thời gian ngắn để tạo hiệu ứng
    setTimeout(() => {
        setAddingToCart(false);
        dispatch(setDrawerOpen(true)); // Đảm bảo drawer mở ra
    }, 300);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-40 flex flex-col items-center justify-center bg-white">
        <Loader2 className="animate-spin text-retroRed mb-4" size={40} />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">Đang tải thông tin...</span>
      </div>
    );
  }

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Sản phẩm không tồn tại</h2>
        <Link to="/shop" className="text-retroRed font-bold uppercase text-xs tracking-widest border-b border-retroRed">Quay lại cửa hàng</Link>
      </div>
    </div>
  );

  const stockCount = product.countInStock ?? product.stock ?? 0;
  const isSoldOut = stockCount === 0;
  const isLowStock = stockCount > 0 && stockCount <= 5;

  return (
    <div className="bg-white min-h-screen pt-28 pb-20 font-sans text-[#333]">
      <div className="container mx-auto px-4 lg:px-16 xl:px-24">
        
        {/* Breadcrumbs */}
        <div className="flex items-center text-[10px] md:text-xs uppercase tracking-widest text-gray-400 mb-10 space-x-2 font-bold">
            <Link to="/" className="hover:text-black transition-colors">TRANG CHỦ</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-black transition-colors">{product.category.toUpperCase()}</Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 mb-24">
          
          {/* LEFT: Image Gallery Section */}
          <div className="lg:w-[55%]">
             <div className="relative aspect-[4/5] bg-white mb-6 group cursor-crosshair">
                <img 
                    src={galleryImages[currentImageIndex]} 
                    alt={product.name} 
                    className={`w-full h-full object-cover transition-all duration-500 ${isSoldOut ? 'grayscale opacity-50' : ''}`} 
                />
                
                <button className="absolute bottom-4 left-4 p-2 bg-white rounded-full shadow-sm text-gray-400 hover:text-black transition-all">
                    <Maximize2 size={16} />
                </button>
             </div>

             <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {galleryImages.map((img, idx) => (
                    <button 
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`w-20 h-20 md:w-24 md:h-24 flex-shrink-0 border transition-all duration-200 ${
                          currentImageIndex === idx 
                            ? 'border-gray-800 opacity-100' 
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                    >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                ))}
             </div>
          </div>

          {/* RIGHT: Product Info Section */}
          <div className="lg:w-[45%] font-sans">
            <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-black uppercase text-[#1A1A1A] leading-[1.1] mb-6 tracking-tight">
                    {product.name}
                </h1>
                
                <div className="mb-8 border-r border-gray-200 pr-4 inline-block">
                    <ul className="text-sm text-gray-500 font-bold space-y-2">
                        {product.description?.split('\n').map((line, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span>-</span>
                            <span>{line.trim()}</span>
                          </li>
                        )) || (
                          <>
                            <li className="flex items-start gap-2"><span>-</span> <span>Chất liệu thun 100% Cotton</span></li>
                            <li className="flex items-start gap-2"><span>-</span> <span>Thiết kế độc quyền từ Reetro</span></li>
                            <li className="flex items-start gap-2"><span>-</span> <span>Form dáng thoải mái, năng động</span></li>
                          </>
                        )}
                    </ul>
                </div>

                <div className="flex justify-between items-center mb-3">
                    <label className="text-[11px] font-black uppercase text-[#1A1A1A] tracking-widest">Kích thước (Size)</label>
                    <button onClick={() => setSelectedSize('')} className="text-[10px] text-gray-400 hover:text-black uppercase font-bold tracking-widest transition-colors">XÓA</button>
                </div>

                <div className="relative mb-6">
                    <select 
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value)}
                        className="w-full border border-gray-200 rounded-sm px-4 py-3 text-xs font-bold uppercase tracking-widest focus:outline-none focus:border-black appearance-none bg-white cursor-pointer"
                    >
                        <option value="">Chọn một kích thước</option>
                        {product.sizes.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>

                <div className="mb-4">
                    <span className="text-4xl font-black text-[#1A1A1A] tracking-tighter">
                        {product.price.toLocaleString()}
                    </span>
                    <span className="text-2xl font-black underline decoration-2 ml-1">đ</span>
                </div>

                <div className="mb-8 flex items-center gap-2">
                    {isSoldOut ? (
                        <div className="flex items-center gap-1.5 text-retroRed font-bold text-xs uppercase tracking-wider bg-red-50 px-3 py-1.5 rounded-sm border border-red-100">
                           <AlertTriangle size={14} /> Hết hàng
                        </div>
                    ) : isLowStock ? (
                        <div className="flex items-center gap-1.5 text-orange-600 font-bold text-xs uppercase tracking-wider bg-orange-50 px-3 py-1.5 rounded-sm border border-orange-100">
                           <AlertTriangle size={14} /> Chỉ còn {stockCount} sản phẩm
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 text-green-600 font-bold text-xs uppercase tracking-wider bg-green-50 px-3 py-1.5 rounded-sm border border-green-100">
                           <PackageCheck size={14} /> Còn lại {stockCount} sản phẩm
                        </div>
                    )}
                </div>

                <button 
                  onClick={() => setIsSizeChartOpen(true)}
                  className="flex items-center gap-2 text-[11px] font-bold uppercase text-[#1A1A1A] hover:text-retroRed mb-8 group transition-colors"
                >
                    <Ruler size={14} className="text-gray-400 group-hover:text-retroRed" /> 
                    <span className="underline decoration-1 underline-offset-4">Bảng hướng dẫn chọn size</span>
                </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-8 items-stretch md:items-center">
                <button
                    disabled={isSoldOut || addingToCart}
                    onClick={handleAddToCart}
                    className={`flex-1 h-14 text-xs font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${
                        isSoldOut 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-[#CC0000] text-white hover:bg-[#AA0000] shadow-sm'
                    }`}
                >
                    {addingToCart ? (
                        <><Loader2 size={16} className="animate-spin" /> Đang thêm...</>
                    ) : isSoldOut ? (
                        'Hết hàng'
                    ) : (
                        'Thêm vào giỏ hàng'
                    )}
                </button>

                <div className={`flex items-center border border-gray-200 h-14 px-4 bg-white min-w-[120px] justify-between ${isSoldOut ? 'opacity-50 pointer-events-none' : ''}`}>
                    <span className="text-sm font-bold w-10 text-center">{quantity}</span>
                    <div className="flex flex-col items-center justify-center gap-1 border-l border-gray-100 pl-4 h-full">
                        <button 
                            disabled={isSoldOut || quantity >= stockCount}
                            onClick={() => setQuantity(quantity + 1)}
                            className="text-gray-400 hover:text-black transition-colors disabled:opacity-30"
                        >
                            <Plus size={12} strokeWidth={3} />
                        </button>
                        <button 
                            disabled={isSoldOut}
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="text-gray-400 hover:text-black transition-colors disabled:opacity-30"
                        >
                            <Minus size={12} strokeWidth={3} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="pt-6 border-t border-gray-200 text-center">
                <p className="text-[11px] font-black uppercase text-[#1A1A1A] mb-1">Đổi hàng miễn phí trong 7 ngày</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Miễn phí giao hàng toàn quốc với hóa đơn trên 800k</p>
            </div>
          </div>
        </div>

        <section className="mt-20">
            <div className="flex items-center gap-8 mb-12 border-b border-gray-100">
                <button 
                    onClick={() => setActiveTab('related')}
                    className={`pb-4 text-[11px] font-black uppercase tracking-widest transition-all relative ${
                        activeTab === 'related' ? 'text-black' : 'text-gray-400 hover:text-black'
                    }`}
                >
                    SẢN PHẨM TƯƠNG TỰ
                    {activeTab === 'related' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-black animate-fade-in" />}
                </button>
                <button 
                    onClick={() => setActiveTab('match')}
                    className={`pb-4 text-[11px] font-black uppercase tracking-widest transition-all relative ${
                        activeTab === 'match' ? 'text-black' : 'text-gray-400 hover:text-black'
                    }`}
                >
                    MATCH WITH
                    {activeTab === 'match' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-black animate-fade-in" />}
                </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 md:gap-10">
                {(activeTab === 'related' 
                    ? relatedProducts.filter(p => p.category === product.category) 
                    : relatedProducts.filter(p => p.category !== product.category)
                ).slice(0, 5).map(item => (
                    <ProductCard key={String(item.id)} product={item} />
                ))}
            </div>
        </section>

      </div>

      <SizeChartModal isOpen={isSizeChartOpen} onClose={() => setIsSizeChartOpen(false)} />
    </div>
  );
};

export default ProductDetail;
