import { Product, BlogPost } from './AuthPage/types';

export const CATEGORY_STRUCTURE: Record<string, string[]> = {
    'ÁO': ['T-shirt', 'Shirt', 'Polo', 'Sweater'],
    'QUẦN': ['Jeans', 'Kaki', 'Shorts'],
    'ÁO KHOÁC': ['Coat', 'Blazer', 'Vest', 'Cardigan'],
    'PHỤ KIỆN': ['Bag', 'Hat', 'Belt', 'Socks', 'Jewelry']
};

export const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Mocha Rust Mode Denim Shirt",
    category: "Tops",
    type: "Shirt",
    price: 680000,
    originalPrice: 850000,
    image: "https://picsum.photos/id/1011/400/500",
    images: [
      "https://picsum.photos/id/1011/400/500", 
      "https://picsum.photos/id/1012/400/500", 
      "https://picsum.photos/id/1013/400/500", 
      "https://picsum.photos/id/1014/400/500"  
    ],
    hoverImage: "https://picsum.photos/id/1012/400/500", 
    description: "Áo sơ mi Oxford cổ điển, chất liệu cotton thoáng mát, form dáng regular fit phù hợp mọi hoàn cảnh.",
    sizes: ["S", "M", "L", "XL"],
    isNew: true,
    isBestSeller: true,
    stock: 100,
    countInStock: 100, // Bổ sung để khớp với type
    rating: 5
  },
  {
    id: "2",
    name: "Vintage Cargo Pants",
    category: "Bottoms",
    type: "Kaki",
    price: 650000,
    image: "https://picsum.photos/id/1059/400/500",
    images: [
       "https://picsum.photos/id/1059/400/500",
       "https://picsum.photos/id/1060/400/500",
       "https://picsum.photos/id/1061/400/500",
       "https://picsum.photos/id/1062/400/500"
    ],
    hoverImage: "https://picsum.photos/id/1060/400/500",
    description: "Quần túi hộp phong cách retro thập niên 90, chất vải kaki dày dặn.",
    sizes: ["29", "30", "31", "32"],
    isBestSeller: true,
    stock: 50,
    countInStock: 50, // Bổ sung để khớp với type
    rating: 4.5
  },
  {
    id: "3",
    name: "Corduroy Overshirt",
    category: "Outerwear",
    type: "Jacket",
    price: 520000,
    image: "https://picsum.photos/id/1005/400/500",
    hoverImage: "https://picsum.photos/id/1006/400/500",
    description: "Áo khoác sơ mi nhung tăm, màu nâu đất ấm áp, dễ phối đồ.",
    sizes: ["M", "L", "XL"],
    isNew: true,
    stock: 30,
    countInStock: 30, // Bổ sung để khớp với type
    rating: 4
  },
  {
    id: "4",
    name: "Pleated Wide Leg Trousers",
    category: "Bottoms",
    type: "Trousers",
    price: 590000,
    image: "https://picsum.photos/id/1012/400/500",
    hoverImage: "https://picsum.photos/id/1013/400/500",
    description: "Quần tây ống rộng xếp ly, mang lại vẻ ngoài thanh lịch và thoải mái.",
    sizes: ["S", "M", "L"],
    stock: 45,
    countInStock: 45, // Bổ sung để khớp với type
    rating: 5
  },
  {
    id: "5",
    name: "Retro Canvas Tote",
    category: "Accessories",
    type: "Bag",
    price: 250000,
    image: "https://picsum.photos/id/103/400/500",
    hoverImage: "https://picsum.photos/id/104/400/500",
    description: "Túi tote vải bố bền bỉ, in họa tiết typography cổ điển.",
    sizes: ["One Size"],
    stock: 200,
    countInStock: 200, // Bổ sung để khớp với type
    rating: 4.8
  },
  {
    id: "6",
    name: "Denim Trucker Jacket",
    category: "Outerwear",
    type: "Jacket",
    price: 850000,
    originalPrice: 990000,
    image: "https://picsum.photos/id/1027/400/500",
    hoverImage: "https://picsum.photos/id/1028/400/500",
    description: "Áo khoác denim form rộng, wash màu vintage.",
    sizes: ["M", "L", "XL"],
    isBestSeller: true,
    stock: 15,
    countInStock: 15, // Bổ sung để khớp với type
    rating: 4.9
  },
  {
    id: "7",
    name: "Chino Shorts",
    category: "Bottoms",
    type: "Shorts",
    price: 350000,
    image: "https://picsum.photos/id/1083/400/500",
    hoverImage: "https://picsum.photos/id/1084/400/500",
    description: "Quần short kaki cơ bản, độ dài trên gối trẻ trung.",
    sizes: ["29", "30", "31", "32"],
    stock: 60,
    countInStock: 60, // Bổ sung để khớp với type
    rating: 4.2
  },
  {
    id: "8",
    name: "Wool Beanie",
    category: "Accessories",
    type: "Hat",
    price: 150000,
    image: "https://picsum.photos/id/1078/400/500",
    hoverImage: "https://picsum.photos/id/1079/400/500",
    description: "Mũ len dệt kim, giữ ấm tốt cho mùa đông.",
    sizes: ["One Size"],
    stock: 100,
    countInStock: 100, // Bổ sung để khớp với type
    rating: 4.5
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: "Nghệ thuật phối đồ Retro không bao giờ lỗi mốt",
    excerpt: "Khám phá những nguyên tắc vàng để mang hơi thở vintage vào tủ đồ hiện đại của bạn mà không bị 'sến'.",
    content: [
      "Phong cách retro không chỉ là việc khoác lên mình những bộ quần áo cũ kỹ. Đó là sự trân trọng quá khứ và tái hiện nó qua lăng kính của hiện tại. Để bắt đầu, hãy tập trung vào màu sắc. Những gam màu như nâu đất, vàng mù tạt (mustard), hay đỏ rượu vang là những lựa chọn an toàn nhưng cực kỳ hiệu quả.",
      "Tiếp theo là chất liệu. Denim thô (raw denim), nhung tăm (corduroy) và len dệt kim là những chất liệu định hình nên phong cách này. Một chiếc áo khoác denim sờn vai phối cùng quần chinos ống rộng là công thức đơn giản nhất cho một ngày dạo phố.",
      "Cuối cùng, đừng quên phụ kiện. Một chiếc mũ beanie hay túi tote vải bố có thể thay đổi hoàn toàn diện mạo của bạn. Hãy nhớ rằng, ranh giới giữa 'cổ điển' và 'lỗi thời' rất mong manh, và chìa khóa nằm ở sự vừa vặn (fit) của trang phục."
    ],
    date: "12 Tháng 10, 2023",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1470&auto=format&fit=crop",
    author: "Minh Anh",
    tags: ["Styling", "Vintage", "Guide"]
  },
  {
    id: 2,
    title: "Sự trỗi dậy của quần Cargo: Từ quân đội đến đường phố",
    excerpt: "Tại sao chiếc quần nhiều túi này lại trở thành item không thể thiếu trong tủ đồ của giới trẻ hiện nay?",
    content: [
      "Quần Cargo, hay còn gọi là quần túi hộp, ban đầu được thiết kế cho quân đội Anh vào năm 1938. Mục đích của những chiếc túi lớn là để đựng bản đồ, đạn dược và các vật dụng cá nhân. Tuy nhiên, qua nhiều thập kỷ, nó đã thoát khỏi chiến trường để trở thành biểu tượng của thời trang đường phố (streetwear).",
      "Vào những năm 90, quần cargo bùng nổ nhờ sự lăng xê của các nhóm nhạc Hip-hop. Ngày nay, Vintro mang đến một phiên bản tinh tế hơn: ống quần gọn gàng hơn, chất liệu mềm mại hơn nhưng vẫn giữ được sự bụi bặm vốn có.",
      "Bạn có thể phối quần cargo với áo thun oversize cho phong cách năng động, hoặc thử nghiệm với áo sơ mi flannel để tạo nên vẻ ngoài Workwear đầy nam tính."
    ],
    date: "05 Tháng 11, 2023",
    image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?q=80&w=1470&auto=format&fit=crop",
    author: "Tùng Denim",
    tags: ["History", "Trends", "Cargo"]
  },
  {
    id: 3,
    title: "Thời trang bền vững: Tương lai của ngành may mặc",
    excerpt: "Tại sao việc chọn một món đồ chất lượng cao, bền bỉ lại là hành động bảo vệ môi trường thiết thực nhất?",
    content: [
      "Fast Fashion (thời trang nhanh) đang tạo ra một lượng rác thải khổng lồ. Tại Vintro, chúng tôi tin vào triết lý 'Buy less, choose well' (Mua ít hơn, chọn kỹ hơn).",
      "Sản phẩm của chúng tôi được làm từ những chất liệu tự nhiên, có độ bền cao theo năm tháng. Một chiếc áo khoác tốt có thể đồng hành cùng bạn 5 năm, thậm chí 10 năm. Khi đó, giá trị sử dụng của nó vượt xa giá thành ban đầu.",
      "Hơn nữa, phong cách vintage bản chất là một vòng tuần hoàn. Những thiết kế kinh điển không bao giờ bị đào thải bởi xu hướng, giúp bạn giảm thiểu nhu cầu mua sắm liên tục."
    ],
    date: "01 Tháng 12, 2023",
    image: "https://images.unsplash.com/photo-1520006403909-838d6b92c22e?q=80&w=1470&auto=format&fit=crop",
    author: "Sarah Nguyen",
    tags: ["Sustainability", "Eco-friendly", "Lifestyle"]
  },
  {
    id: 4,
    title: "Denim on Denim: Phối sao cho ngầu?",
    excerpt: "Quy tắc phối đồ 'nguyên cây bò' sao cho không bị nhàm chán và nặng nề.",
    content: [
      "Denim on Denim, hay còn gọi là Canadian Tuxedo, là một phong cách đầy thách thức nhưng cực kỳ cuốn hút nếu biết cách chinh phục. Quy tắc đầu tiên: Tạo sự tương phản.",
      "Đừng mặc áo và quần cùng một tông màu xanh y hệt nhau (trừ khi đó là một bộ set được thiết kế sẵn). Hãy thử phối áo khoác denim màu nhạt (light wash) với quần jeans màu chàm tối (raw indigo). Sự chênh lệch màu sắc sẽ tạo chiều sâu cho trang phục.",
      "Phụ kiện da là người bạn thân thiết nhất của denim. Một đôi boots da màu nâu hoặc thắt lưng da bò sẽ là điểm nhấn hoàn hảo để cân bằng lại sự thô ráp của vải bò."
    ],
    date: "15 Tháng 1, 2024",
    image: "https://images.unsplash.com/photo-1475180098004-ca77a66827be?q=80&w=1372&auto=format&fit=crop",
    author: "Tùng Denim",
    tags: ["Styling", "Denim", "Tips"]
  }
];

export const ADMIN_USER = {
  name: "Admin User",
  email: "admin@reetro.com",
  avatar: "https://picsum.photos/id/64/100/100"
};