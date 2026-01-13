import { Product } from '../AuthPage/types';
import { BlogPost } from '../AuthPage/types';
import { mockApi } from './mockApi';
import { BLOG_POSTS } from '../constants';

// Cache để lưu trữ dữ liệu sản phẩm và bài viết
let productsCache: Product[] = [];
let blogPostsCache: BlogPost[] = BLOG_POSTS;

// Khởi tạo cache khi module được load
const initializeCache = async () => {
  if (productsCache.length === 0) {
    try {
      productsCache = await mockApi.getAllProducts({});
    } catch (error) {
      console.error('Failed to load products for chat:', error);
    }
  }
};

// Gọi khởi tạo ngay khi module được import
initializeCache();

/**
 * Tìm kiếm sản phẩm dựa trên câu hỏi của người dùng
 */
export const searchProducts = async (query: string): Promise<Product[]> => {
  await initializeCache();
  
  const lowerQuery = query.toLowerCase().trim();
  
  // Từ khóa liên quan đến sản phẩm
  const productKeywords = [
    'sản phẩm', 'sản phẩm nào', 'có gì', 'mua', 'giá', 'áo', 'quần', 
    'áo sơ mi', 'quần jean', 'quần cargo', 'áo khoác', 'denim',
    'vintage', 'retro', 'cổ điển', 'show', 'hiển thị', 'tìm', 'tìm kiếm',
    'cho tôi xem', 'xem sản phẩm', 'danh sách', 'có những gì'
  ];
  
  // Kiểm tra xem câu hỏi có liên quan đến sản phẩm không
  const isProductQuery = productKeywords.some(keyword => lowerQuery.includes(keyword));
  
  // Luôn thử tìm kiếm theo tên, mô tả, category trước
  if (productsCache.length > 0) {
    const searchResults = productsCache.filter(product => {
      const searchText = `${product.name} ${product.description} ${product.category} ${product.type || ''}`.toLowerCase();
      return searchText.includes(lowerQuery);
    });
    
    if (searchResults.length > 0) {
      return searchResults.slice(0, 3); // Trả về tối đa 3 sản phẩm
    }
  }
  
  // Nếu có từ khóa sản phẩm rõ ràng nhưng không tìm thấy kết quả cụ thể
  if (isProductQuery) {
    const featured = productsCache
      .filter(p => p.isBestSeller || p.isNew)
      .slice(0, 3);
    
    if (featured.length > 0) return featured;
    
    // Nếu không có sản phẩm nổi bật, trả về 3 sản phẩm đầu tiên
    return productsCache.slice(0, 3);
  }
  
  return [];
};

/**
 * Tìm kiếm bài viết/blog dựa trên câu hỏi
 */
export const searchBlogPosts = (query: string): BlogPost[] => {
  const lowerQuery = query.toLowerCase().trim();
  
  const blogKeywords = [
    'bài viết', 'tin tức', 'blog', 'hướng dẫn', 'phong cách', 'styling',
    'cách phối', 'mẹo', 'tips', 'xu hướng', 'trend', 'vintage', 'retro',
    'denim', 'cargo', 'bền vững', 'sustainable'
  ];
  
  const isBlogQuery = blogKeywords.some(keyword => lowerQuery.includes(keyword));
  
  if (isBlogQuery) {
    // Tìm kiếm trong tiêu đề, excerpt, tags và content
    const results = blogPostsCache.filter(post => {
      const searchText = `${post.title} ${post.excerpt} ${post.tags.join(' ')} ${post.content.join(' ')}`.toLowerCase();
      return searchText.includes(lowerQuery);
    });
    
    if (results.length > 0) {
      return results.slice(0, 2); // Trả về tối đa 2 bài viết
    }
    
    // Nếu không tìm thấy, trả về bài viết mới nhất
    return blogPostsCache.slice(0, 2);
  }
  
  return [];
};

/**
 * Phân tích câu hỏi và trả về loại phản hồi phù hợp
 */
export interface ChatResponse {
  type: 'products' | 'blog' | 'text' | 'faq';
  products?: Product[];
  blogPosts?: BlogPost[];
  text?: string;
}

export const analyzeQuery = async (query: string): Promise<ChatResponse> => {
  const lowerQuery = query.toLowerCase().trim();
  
  // FAQ responses
  if (lowerQuery.includes('size') || lowerQuery.includes('kích cỡ')) {
    return {
      type: 'text',
      text: 'Bạn vui lòng cung cấp chiều cao và cân nặng để Vintro tư vấn size chuẩn nhất nhé! Ví dụ: "Tôi cao 170cm, nặng 65kg"'
    };
  }
  
  if (lowerQuery.includes('đổi trả') || lowerQuery.includes('đổi hàng') || lowerQuery.includes('trả hàng')) {
    return {
      type: 'text',
      text: 'Vintro hỗ trợ đổi hàng trong vòng 7 ngày kể từ khi nhận hàng. Sản phẩm phải còn nguyên tem, chưa sử dụng và trong tình trạng ban đầu. Bạn có thể liên hệ hotline hoặc email để được hỗ trợ đổi trả.'
    };
  }
  
  if (lowerQuery.includes('vận chuyển') || lowerQuery.includes('phí ship') || lowerQuery.includes('shipping')) {
    return {
      type: 'text',
      text: 'Vintro miễn phí vận chuyển cho đơn hàng trên 500.000đ. Với đơn hàng dưới 500.000đ, phí vận chuyển là 30.000đ. Thời gian giao hàng: 2-5 ngày làm việc tại TP.HCM và Hà Nội, 5-7 ngày với các tỉnh thành khác.'
    };
  }
  
  if (lowerQuery.includes('đơn hàng') || lowerQuery.includes('order')) {
    return {
      type: 'text',
      text: 'Để kiểm tra đơn hàng, bạn vui lòng đăng nhập vào tài khoản hoặc cung cấp mã đơn hàng. Bạn có mã đơn hàng không?'
    };
  }
  
  // Tìm kiếm sản phẩm
  const products = await searchProducts(query);
  if (products.length > 0) {
    return {
      type: 'products',
      products,
      text: `Tôi tìm thấy ${products.length} sản phẩm phù hợp với bạn:`
    };
  }
  
  // Tìm kiếm bài viết
  const blogPosts = searchBlogPosts(query);
  if (blogPosts.length > 0) {
    const titles = blogPosts.map(p => `"${p.title}"`).join(', ');
    return {
      type: 'blog',
      blogPosts,
      text: `Tôi tìm thấy ${blogPosts.length} bài viết liên quan: ${titles}. Bạn có muốn xem chi tiết không?`
    };
  }
  
  // Default response
  return {
    type: 'text',
    text: 'Cảm ơn bạn đã nhắn tin! Bạn có thể hỏi tôi về:\n• Sản phẩm (ví dụ: "Cho tôi xem áo sơ mi", "Có quần cargo không?")\n• Bài viết (ví dụ: "Bài viết về phong cách retro")\n• Chính sách (đổi trả, vận chuyển, size)\n• Hoặc bất kỳ câu hỏi nào khác!'
  };
};
