import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../AuthPage/types';

interface ChatProductCardProps {
  product: Product;
}

const ChatProductCard: React.FC<ChatProductCardProps> = ({ product }) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN').format(price);
  };

  return (
    <Link 
      to={`/product/${product.id}`}
      className="block bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover"
        />
        {product.isNew && (
          <span className="absolute top-2 left-2 bg-black text-white text-[8px] font-bold uppercase px-2 py-0.5">
            Mới
          </span>
        )}
        {product.isBestSeller && (
          <span className="absolute top-2 right-2 bg-retroRed text-white text-[8px] font-bold uppercase px-2 py-0.5">
            Bán chạy
          </span>
        )}
      </div>
      <div className="p-3">
        <h4 className="text-xs font-bold text-gray-900 mb-1 line-clamp-2 leading-tight">
          {product.name}
        </h4>
        <p className="text-[10px] text-gray-500 mb-2 line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-900">
              {formatPrice(product.price)}đ
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[10px] text-gray-400 line-through">
                {formatPrice(product.originalPrice)}đ
              </span>
            )}
          </div>
          {product.rating && (
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-yellow-500">★</span>
              <span className="text-[10px] text-gray-500">{product.rating}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ChatProductCard;
