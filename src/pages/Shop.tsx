import React, { useState, useRef, useEffect, useMemo } from 'react';
import ProductCard from '../components/ProductCard';
import { useLocation, useNavigate } from '../context/CartContext';
import { SortOption } from '../AuthPage/types';
import { ChevronDown, Check, Loader2, X } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { CATEGORY_STRUCTURE } from '../constants';

const Shop: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  
  const urlCategory = searchParams.get('category') || 'All';
  const urlType = searchParams.get('type') || null;

  const { data: allProducts, isLoading } = useProducts();

  const [activeCategory, setActiveCategory] = useState<string>(urlCategory);
  const [activeType, setActiveType] = useState<string | null>(urlType);
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  
  const MIN_PRICE = 0;
  const MAX_PRICE = 2000000;
  const [priceRange, setPriceRange] = useState<[number, number]>([MIN_PRICE, MAX_PRICE]);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null);

  useEffect(() => {
      setActiveCategory(urlCategory);
      setActiveType(urlType);
  }, [urlCategory, urlType]);

  const filteredProducts = useMemo(() => {
      if (!allProducts) return [];
      let result = allProducts;

      if (activeCategory !== 'All') {
          result = result.filter(p => p.category === activeCategory);
      }
      
      if (activeType) {
          result = result.filter(p => p.type === activeType);
      }

      result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

      result = [...result].sort((a, b) => {
          switch (sortOption) {
              case 'price-asc': return a.price - b.price;
              case 'price-desc': return b.price - a.price;
              default: 
                // Sửa lỗi tại đây: So sánh isNew trước, sau đó so sánh ID chuỗi
                return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || String(b.id).localeCompare(String(a.id));
          }
      });
      return result;
  }, [allProducts, activeCategory, activeType, priceRange, sortOption]);

  const handleCategoryClick = (cat: string) => {
      navigate(`/shop?category=${cat}`);
  };

  const handleTypeClick = (cat: string, type: string) => {
      navigate(`/shop?category=${cat}&type=${type}`);
  };

  const handleClearFilters = () => {
      setPriceRange([MIN_PRICE, MAX_PRICE]);
      setSortOption('newest');
      navigate('/shop');
  };

  const handleMouseDown = (thumb: 'min' | 'max') => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(thumb);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !sliderRef.current) return;
      const rect = sliderRef.current.getBoundingClientRect();
      const offsetX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      const percentage = offsetX / rect.width;
      const value = Math.round(percentage * (MAX_PRICE - MIN_PRICE) + MIN_PRICE);

      setPriceRange(prev => {
        const [min, max] = prev;
        const SNAP_THRESHOLD = 100000;
        if (isDragging === 'min') {
           const newMin = Math.min(value, max - SNAP_THRESHOLD);
           return [Math.max(MIN_PRICE, newMin), max];
        } else {
           const newMax = Math.max(value, min + SNAP_THRESHOLD);
           return [min, Math.min(MAX_PRICE, newMax)];
        }
      });
    };
    const handleMouseUp = () => setIsDragging(null);
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const fmt = (n: number) => n.toLocaleString();
  
  const sortLabels: Record<SortOption, string> = {
    'newest': 'MỚI NHẤT',
    'price-asc': 'GIÁ: THẤP - CAO',
    'price-desc': 'GIÁ: CAO - THẤP',
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-40 pb-20 flex justify-center items-start">
         <div className="flex flex-col items-center gap-3">
            <Loader2 className="animate-spin text-retroRed" size={32} />
         </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pt-28 pb-20 font-sans text-[#1A1A1A]">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 pb-6 border-b border-gray-100 gap-6 md:gap-0 relative z-30">
            <div className="relative group/cat self-start md:self-auto">
                <button className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:text-retroRed transition-colors py-2 cursor-pointer">
                    DANH MỤC <ChevronDown size={14} className="group-hover/cat:rotate-180 transition-transform duration-300"/>
                </button>
                <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover/cat:opacity-100 group-hover/cat:visible transition-all duration-300 ease-out w-64 transform translate-y-2 group-hover/cat:translate-y-0">
                    <div className="bg-white border border-gray-100 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] py-4 flex flex-col">
                        <button onClick={() => handleCategoryClick('All')} className={`text-left px-6 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-colors ${activeCategory === 'All' ? 'text-retroRed' : 'text-gray-500 hover:text-black'}`}>TẤT CẢ</button>
                        {Object.entries(CATEGORY_STRUCTURE).map(([cat, types]) => (
                            <div key={cat} className="group/item relative">
                                <button onClick={() => handleCategoryClick(cat)} className={`w-full text-left px-6 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-colors flex justify-between items-center ${activeCategory === cat ? 'text-black' : 'text-gray-500 hover:text-black'}`}>{cat}</button>
                                <div className={`overflow-hidden transition-all duration-500 ${activeCategory === cat ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <div className="bg-gray-50 py-2 border-y border-gray-100">
                                        {types.map(type => (
                                            <button key={type} onClick={(e) => { e.stopPropagation(); handleTypeClick(cat, type); }} className={`block w-full text-left px-10 py-1.5 text-[10px] font-bold uppercase tracking-widest hover:text-retroRed transition-colors ${activeType === type ? 'text-retroRed' : 'text-gray-400'}`}>{type}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-8 w-full md:w-auto justify-end">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <span className="text-[10px] font-bold text-gray-400 min-w-[50px] text-right">{fmt(priceRange[0])}</span>
                    <div ref={sliderRef} className="relative w-full md:w-40 h-[2px] bg-gray-200 cursor-pointer touch-none py-2 group/slider">
                        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-[2px] bg-gray-200 group-hover/slider:bg-gray-300 transition-colors"></div>
                        <div className="absolute top-1/2 -translate-y-1/2 h-[2px] bg-black" style={{ left: `${(priceRange[0] / MAX_PRICE) * 100}%`, right: `${100 - (priceRange[1] / MAX_PRICE) * 100}%` }}></div>
                        <div onMouseDown={handleMouseDown('min')} className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-black rounded-full cursor-ew-resize hover:scale-125 transition-transform z-10 border-2 border-white shadow-sm" style={{ left: `calc(${(priceRange[0] / MAX_PRICE) * 100}% - 6px)` }}></div>
                        <div onMouseDown={handleMouseDown('max')} className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-black rounded-full cursor-ew-resize hover:scale-125 transition-transform z-10 border-2 border-white shadow-sm" style={{ left: `calc(${(priceRange[1] / MAX_PRICE) * 100}% - 6px)` }}></div>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 min-w-[60px]">{fmt(priceRange[1])}</span>
                </div>
                <div className="h-4 w-px bg-gray-200 hidden md:block"></div>
                <div className="relative group/sort z-20 flex items-center">
                    <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:text-retroRed transition-colors py-2">{sortLabels[sortOption]} <ChevronDown size={14} /></button>
                    <div className="absolute top-full right-0 pt-4 opacity-0 invisible group-hover/sort:opacity-100 group-hover/sort:visible transition-all duration-300 w-48 transform translate-y-2 group-hover/sort:translate-y-0">
                        <div className="bg-white border border-gray-100 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] py-2 flex flex-col">
                            {(Object.keys(sortLabels) as SortOption[]).map((option) => (
                                <button key={option} onClick={() => setSortOption(option)} className={`text-left px-4 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-gray-50 hover:text-retroRed transition-colors flex justify-between items-center ${sortOption === option ? 'text-retroRed' : 'text-gray-500'}`}>{sortLabels[option]} {sortOption === option && <Check size={12} />}</button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {(activeCategory !== 'All' || activeType) && (
            <div className="flex items-center gap-3 mb-10 animate-fade-in">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">ĐANG XEM:</span>
                <div className="flex gap-2">
                    {activeCategory !== 'All' && (
                        <span className="px-3 py-1.5 bg-black text-white text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 transition-transform hover:scale-105">
                            {activeCategory}
                            <button onClick={() => handleCategoryClick('All')}><X size={12}/></button>
                        </span>
                    )}
                    {activeType && (
                        <span className="px-3 py-1.5 border border-black text-black text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 transition-transform hover:scale-105 hover:bg-gray-50">
                            {activeType}
                            <button onClick={() => handleTypeClick(activeCategory, '')}><X size={12}/></button>
                        </span>
                    )}
                </div>
            </div>
        )}

        <div className="min-h-[500px]">
            {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 animate-fade-in">
                    {filteredProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-32 border border-dashed border-gray-200 bg-gray-50 rounded-sm">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">Không tìm thấy sản phẩm phù hợp</p>
                    <button onClick={handleClearFilters} className="text-xs font-bold uppercase text-retroRed border-b border-retroRed pb-0.5 hover:text-black hover:border-black transition-colors">Xóa bộ lọc</button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Shop;