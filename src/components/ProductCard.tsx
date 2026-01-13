
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../AuthPage/types';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const galleryImages = useMemo(() => {
      const imgs: string[] = [];
      if (product.image && product.image.trim() !== '') imgs.push(product.image);
      if (product.images && Array.isArray(product.images)) {
          product.images.forEach(img => { if (img && img.trim() !== '') imgs.push(img); });
      }
      if (product.hoverImage && product.hoverImage.trim() !== '') imgs.push(product.hoverImage);
      return Array.from(new Set(imgs)).slice(0, 2);
  }, [product]);

  const [activeImage, setActiveImage] = useState<string>(galleryImages[0] || '');
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
      if (galleryImages.length > 0) setActiveImage(galleryImages[0]);
  }, [galleryImages]);

  const handleMouseEnterCard = () => setIsHovered(true);
  const handleMouseLeaveCard = () => {
      setIsHovered(false);
      setActiveImage(galleryImages[0]);
  };

  const secondaryImage = galleryImages.length > 1 ? galleryImages[1] : null;
  const showOverlay = secondaryImage && activeImage === galleryImages[0];

  const stockCount = product.countInStock ?? product.stock ?? 0;
  const isSoldOut = stockCount === 0;
  const isLowStock = stockCount > 0 && stockCount <= 5;

  return (
    <div 
        className="group/card flex flex-col items-center animate-fade-in relative"
        onMouseEnter={handleMouseEnterCard}
        onMouseLeave={handleMouseLeaveCard}
    >
      <Link to={`/product/${product.id}`} className="block w-full">
        <div className={`relative w-full aspect-[3/4] overflow-hidden bg-offwhite mb-4 border border-gray-50 flex items-center justify-center ${isSoldOut ? 'opacity-70 grayscale' : ''}`}>
          {activeImage ? (
             <img 
                src={activeImage} 
                alt={product.name} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-in-out group-hover/card:scale-110"
             />
          ) : (
             <div className="text-gray-300 text-[10px] uppercase font-bold tracking-widest">No Image</div>
          )}

          {showOverlay && !isSoldOut && (
              <img 
                  src={secondaryImage}
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover/card:opacity-100 transition-all duration-700 ease-in-out group-hover/card:scale-110"
              />
          )}
          
          {/* Status Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
            {product.isNew && !isSoldOut && (
                <span className="bg-white/90 backdrop-blur px-2 py-1 text-[8px] font-bold uppercase tracking-[0.2em] border border-gray-100 shadow-sm">
                    New
                </span>
            )}
            {isLowStock && (
                <span className="bg-retroRed text-white px-2 py-1 text-[8px] font-bold uppercase tracking-[0.2em] shadow-sm animate-pulse">
                    Sắp hết
                </span>
            )}
          </div>

          {isSoldOut ? (
             <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-20">
                <div className="bg-white px-4 py-2 border border-black shadow-lg">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-black">HẾT HÀNG</span>
                </div>
             </div>
          ) : product.originalPrice && (
              <span className="absolute top-4 right-4 bg-retroRed text-white px-2 py-1 text-[8px] font-bold uppercase tracking-[0.2em] z-10 shadow-sm">
                  SALE
              </span>
          )}
        </div>
      </Link>

      {/* Quick Thumbnails - visible on hover */}
      <div className={`flex gap-2 mb-4 w-full justify-center px-2 transition-all duration-700 ease-in-out overflow-hidden ${isHovered && galleryImages.length > 1 && !isSoldOut ? 'opacity-100 max-h-16 pt-1' : 'opacity-0 max-h-0'}`}>
          {galleryImages.map((img, idx) => (
            <div 
              key={idx}
              onMouseEnter={() => setActiveImage(img)}
              className={`w-10 h-12 border transition-all duration-300 bg-white ${
                  activeImage === img ? 'border-navy' : 'border-transparent opacity-40 hover:opacity-100 hover:border-gray-200'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
      </div>

      <div className="flex flex-col items-center text-center w-full px-2">
        <span className={`text-[9px] font-bold uppercase tracking-[0.2em] mb-1 ${isSoldOut ? 'text-gray-200' : 'text-gray-300'}`}>{product.category}</span>
        <Link to={`/product/${product.id}`} className="block">
          <h3 className={`text-[11px] md:text-xs font-bold uppercase tracking-[0.1em] leading-tight mb-2 line-clamp-2 min-h-[2.4em] transition-colors duration-500 ${isSoldOut ? 'text-gray-400' : 'text-navy group-hover/card:text-retroRed'}`}>
            {product.name}
          </h3>
        </Link>
        
        <div className="flex items-center gap-3">
           <span className={`text-sm font-bold font-sans tracking-tight ${isSoldOut ? 'text-gray-300' : 'text-navy'}`}>
             {product.price.toLocaleString()}đ
           </span>
           {product.originalPrice && (
             <span className="text-[10px] text-gray-300 line-through decoration-gray-300">
               {product.originalPrice.toLocaleString()}đ
             </span>
           )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
