
import React from 'react';
import { Link } from 'react-router-dom';
import { BLOG_POSTS } from 'c:/Users/3T/vintro/constants';
import { ArrowRight } from 'lucide-react';

const NewsPage: React.FC = () => {
  const featuredPost = BLOG_POSTS[0];
  const regularPosts = BLOG_POSTS.slice(1);

  return (
    <div className="bg-offwhite min-h-screen pt-28 pb-20 font-sans text-[#1A1A1A]">
      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Page Header */}
        <div className="text-center mb-16 relative">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-2 block">Vintro Journal</span>
          <h1 className="text-5xl md:text-7xl font-display font-bold uppercase tracking-tight text-[#1A1A1A]">
            The Editorial
          </h1>
          <div className="w-24 h-1 bg-[#1A1A1A] mx-auto mt-6"></div>
          <p className="mt-4 text-sm font-serif italic text-gray-600 max-w-lg mx-auto">
            Những câu chuyện về phong cách, lịch sử thời trang và văn hóa Retro.
          </p>
        </div>

        {/* Featured Article */}
        <section className="mb-20">
          <Link to={`/news/${featuredPost.id}`} className="group block">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border border-gray-200 bg-white hover:shadow-xl transition-shadow duration-300">
              <div className="relative aspect-[4/3] lg:aspect-auto overflow-hidden">
                <img 
                  src={featuredPost.image} 
                  alt={featuredPost.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4 bg-white px-3 py-1 text-xs font-bold uppercase tracking-widest border border-black">
                  Mới nhất
                </div>
              </div>
              <div className="p-8 lg:p-16 flex flex-col justify-center relative">
                <div className="flex items-center gap-4 text-xs text-gray-500 font-bold uppercase tracking-widest mb-4">
                  <span>{featuredPost.date}</span>
                  <span className="w-8 h-px bg-gray-300"></span>
                  <span>{featuredPost.tags[0]}</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#1A1A1A] mb-6 leading-tight group-hover:underline decoration-1 underline-offset-4">
                  {featuredPost.title}
                </h2>
                <p className="text-gray-600 mb-8 font-serif leading-relaxed line-clamp-3">
                  {featuredPost.excerpt}
                </p>
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-retroRed group-hover:gap-4 transition-all">
                  Đọc tiếp <ArrowRight size={16} />
                </div>
              </div>
            </div>
          </Link>
        </section>

        {/* Categories / Divider */}
        <div className="flex items-center justify-between border-y-2 border-black py-4 mb-12">
           <span className="text-xs md:text-sm font-bold uppercase tracking-widest">Tin nổi bật</span>
           <span className="text-xs md:text-sm font-bold uppercase tracking-widest hidden md:block">Xu hướng</span>
           <span className="text-xs md:text-sm font-bold uppercase tracking-widest hidden md:block">Phong cách sống</span>
           <span className="text-xs md:text-sm font-bold uppercase tracking-widest">Kiến thức</span>
        </div>

        {/* Grid Articles */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {regularPosts.map((post) => (
            <article key={post.id} className="group flex flex-col h-full">
              <Link to={`/news/${post.id}`} className="block overflow-hidden mb-5 border border-gray-100 relative">
                <div className="aspect-[3/2] overflow-hidden">
                  <img 
                    src={post.image} 
                    alt={post.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="absolute bottom-0 left-0 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-widest border-t border-r border-gray-200">
                    {post.tags[0]}
                </div>
              </Link>
              
              <div className="flex-1 flex flex-col">
                <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">
                  {post.date}
                </div>
                <Link to={`/news/${post.id}`}>
                  <h3 className="text-xl font-serif font-bold text-[#1A1A1A] mb-3 leading-snug group-hover:text-retroRed transition-colors">
                    {post.title}
                  </h3>
                </Link>
                <p className="text-sm text-gray-500 font-serif leading-relaxed line-clamp-3 mb-4 flex-1">
                  {post.excerpt}
                </p>
                <Link 
                  to={`/news/${post.id}`} 
                  className="inline-block text-xs font-bold uppercase tracking-wider border-b border-black pb-0.5 self-start hover:text-retroRed hover:border-retroRed transition-colors"
                >
                  Xem chi tiết
                </Link>
              </div>
            </article>
          ))}
        </section>

        {/* Newsletter Signup (Magazine style) */}
        <section className="mt-24 border-t border-gray-200 pt-16">
          <div className="bg-[#1A1A1A] text-white p-8 md:p-16 text-center relative overflow-hidden">
             {/* Decorative Background Text */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[150px] font-display font-bold text-white opacity-[0.03] pointer-events-none whitespace-nowrap">
                SUBSCRIBE
             </div>

             <div className="relative z-10 max-w-2xl mx-auto">
                <h3 className="text-2xl md:text-3xl font-serif font-bold mb-4">Đăng ký nhận bản tin Vintro</h3>
                <p className="text-gray-400 mb-8 font-light">
                  Nhận những bài viết mới nhất về xu hướng thời trang retro và các ưu đãi độc quyền hàng tuần.
                </p>
                <form className="flex flex-col sm:flex-row gap-4">
                  <input 
                    type="email" 
                    placeholder="Địa chỉ email của bạn" 
                    className="flex-1 bg-white/10 border border-white/20 text-white placeholder-gray-500 px-6 py-4 focus:outline-none focus:bg-white focus:text-black transition-colors"
                  />
                  <button className="bg-white text-black font-bold uppercase tracking-widest px-8 py-4 hover:bg-retroRed hover:text-white transition-colors">
                    Đăng ký
                  </button>
                </form>
             </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default NewsPage;