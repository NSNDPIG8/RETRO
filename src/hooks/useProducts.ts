
import { useState, useEffect } from 'react';
import { Product } from '../AuthPage/types';
import { mockApi } from '../utils/mockApi';

// Hook này giờ sẽ tải toàn bộ sản phẩm để Shop page tự lọc (Client-side filtering)
// Giúp chuyển mục mượt mà tức thì, không cần loading lại
export const useProducts = () => {
  const [data, setData] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAllProducts = async () => {
        setIsLoading(true);
        try {
            // Gọi API lấy tất cả không filter
            const products = await mockApi.getAllProducts({});
            setData(products);
        } catch (error) {
            console.error("Failed to fetch products", error);
        } finally {
            setIsLoading(false);
        }
    };

    fetchAllProducts();
  }, []);

  return { data, isLoading };
};
