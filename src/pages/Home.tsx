
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const [currentLook, setCurrentLook] = useState(0);

  // Bạn có thể thêm ảnh của mình vào danh sách này.
  // 'imagePosition' giúp bạn chỉnh trọng tâm ảnh nếu bị cắt mất phần quan trọng (VD: 'top' để lấy phần đầu, 'center' để lấy giữa).
  const looks = [
    {
      id: 1,
      tagline: "STRIPES GREY",
      titleLine1: "WORKING",
      titleLine2: "LONG SLEEVES",
      titleLine3: "SHIRT",
      image: "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?q=80&w=1887&auto=format&fit=crop", 
      imagePosition: "center", // Mặc định là giữa
      link: "/shop?category=Áo"
    },
    {
      id: 2,
      tagline: "VINTRO STUDIO",
      titleLine1: "OVERSIZED",
      titleLine2: "DENIM",
      titleLine3: "COLLECTION",
      image: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?q=80&w=1887&auto=format&fit=crop", 
      imagePosition: "top", // Ưu tiên hiển thị phần trên của ảnh
      link: "/shop?category=Quần"
    },
    {
      id: 3,
      tagline: "ESSENTIALS",
      titleLine1: "MODERN",
      titleLine2: "UTILITY",
      titleLine3: "VEST",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1020&auto=format&fit=crop", 
      imagePosition: "center",
      link: "/shop"
    },
    {
      id: 4,
      tagline: "NEW ARRIVAL",
      titleLine1: "STREET",
      titleLine2: "URBAN",
      titleLine3: "STYLE",
      image: "https://images.unsplash.com/photo-1550614000-4b9519e02a48?q=80&w=1887&auto=format&fit=crop", 
      imagePosition: "center",
      link: "/shop"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentLook((prev) => (prev + 1) % looks.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [looks.length]);

  return (
    <main className="overflow-hidden bg-white mt-20 h-[calc(100vh-5rem)]">
      {/* Editorial Studio Hero */}
      <section className="relative w-full h-full bg-[#737373] overflow-hidden">
        {looks.map((look, index) => (
          <div 
            key={look.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${index === currentLook ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
          >
            <div className="container mx-auto px-6 h-full relative flex items-center z-20">
              {/* Margin Left ensures text doesn't overlap with the dots on the left */}
              <div className="ml-16 md:ml-24 lg:ml-32 mt-10 md:mt-0 max-w-2xl">
                <span className="block text-white/90 font-mono text-sm md:text-base uppercase tracking-[0.3em] mb-4 md:mb-6 animate-slide-up shadow-sm">
                  {look.tagline}
                </span>
                <h2 className="text-5xl md:text-7xl lg:text-[7rem] font-sans font-black text-white leading-[0.9] uppercase tracking-tighter drop-shadow-lg">
                  <span className="block animate-slide-in-right" style={{animationDelay: '0.2s'}}>{look.titleLine1}</span>
                  <span className="block animate-slide-in-right" style={{animationDelay: '0.3s'}}>{look.titleLine2}</span>
                  <span className="block animate-slide-in-right" style={{animationDelay: '0.4s'}}>{look.titleLine3}</span>
                </h2>
                
                <Link 
                  to={look.link}
                  className="inline-block mt-8 px-8 py-3 bg-white text-black font-bold text-xs uppercase tracking-widest hover:bg-black hover:text-white transition-colors rounded-full"
                >
                  Shop Collection
                </Link>
              </div>
            </div>

            {/* Full Width Background Image */}
            <div className="absolute inset-0 z-10 pointer-events-none">
                 <div className="h-full w-full relative">
                    <img 
                      src={look.image} 
                      alt={look.titleLine1}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: look.imagePosition || 'center' }} // Sử dụng vị trí tùy chỉnh
                    />
                    {/* Improved Gradient Overlay: Ensures text is readable on ANY image background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent"></div>
                 </div>
            </div>
          </div>
        ))}
        
        {/* Slider Navigation Dots (Sidebar) */}
        <div className="absolute left-6 md:left-12 top-1/2 transform -translate-y-1/2 z-30 flex flex-col gap-4">
          {looks.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentLook(idx)}
              className={`w-3 h-3 rounded-full border border-white transition-all duration-300 shadow-md ${
                currentLook === idx ? 'bg-white scale-125' : 'bg-transparent hover:bg-white/50'
              }`}
            >
              <span className="sr-only">Slide {idx + 1}</span>
            </button>
          ))}
          <span className="text-white text-[10px] font-bold uppercase tracking-widest writing-vertical-rl rotate-180 mt-4 opacity-70 drop-shadow-md">
            0{currentLook + 1} / 0{looks.length}
          </span>
        </div>
      </section>
    </main>
  );
};

export default Home;
