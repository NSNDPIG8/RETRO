
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { BLOG_POSTS } from 'c:/Users/3T/vintro/constants';
import { Facebook, Twitter, Link as LinkIcon, ChevronLeft } from 'lucide-react';

const BlogPostPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const post = BLOG_POSTS.find(p => p.id === Number(id));

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-offwhite">
        <h2 className="text-2xl font-serif font-bold mb-4">Bài viết không tồn tại</h2>
        <Link to="/news" className="text-retroRed hover:underline font-bold uppercase text-sm">Quay lại trang tin tức</Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pt-28 pb-20 font-serif text-[#1A1A1A]">
      {/* Progress Bar (Visual only) */}
      <div className="fixed top-20 left-0 w-full h-1 bg-gray-100 z-40">
        <div className="h-full bg-black w-1/3"></div> 
      </div>

      <div className="container mx-auto px-4 lg:px-20 max-w-4xl">
        
        {/* Back Link */}
        <Link to="/news" className="inline-flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-widest text-gray-500 hover:text-black mb-8 group">
          <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
          Trở về Tạp chí
        </Link>

        {/* Header */}
        <header className="mb-10 text-center">
          <div className="flex items-center justify-center gap-3 text-xs font-sans font-bold uppercase tracking-widest text-retroRed mb-4">
             {post.tags.map(tag => (
               <span key={tag} className="border border-retroRed px-2 py-0.5">{tag}</span>
             ))}
          </div>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-6 text-navy">
            {post.title}
          </h1>
          <div className="flex items-center justify-center gap-6 text-sm text-gray-500 font-sans">
            <span className="font-bold text-black">{post.author}</span>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <span>{post.date}</span>
          </div>
        </header>

        {/* Hero Image */}
        <div className="w-full aspect-video mb-12 overflow-hidden shadow-sm">
          <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
        </div>

        {/* Content Body */}
        <article className="prose prose-lg prose-headings:font-serif prose-p:text-gray-700 prose-p:leading-8 max-w-none mb-16 px-2 md:px-10">
          <p className="lead text-xl md:text-2xl italic text-gray-500 font-serif mb-8 border-l-4 border-retroRed pl-6">
            {post.excerpt}
          </p>
          
          <div className="space-y-6 font-sans md:font-serif text-base md:text-lg">
             {post.content.map((paragraph, idx) => (
                <p key={idx}>
                   {idx === 0 && (
                     <span className="float-left text-6xl font-display font-bold text-black pr-3 leading-[0.8]">
                       {paragraph.charAt(0)}
                     </span>
                   )}
                   {idx === 0 ? paragraph.slice(1) : paragraph}
                </p>
             ))}
          </div>

          <div className="my-10 border-t border-b border-gray-100 py-8">
             <div className="text-center font-sans text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
                Chia sẻ bài viết này
             </div>
             <div className="flex justify-center gap-4">
                <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-[#1877F2] hover:text-white transition-colors">
                   <Facebook size={18} />
                </button>
                <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-[#1DA1F2] hover:text-white transition-colors">
                   <Twitter size={18} />
                </button>
                <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-black hover:text-white transition-colors">
                   <LinkIcon size={18} />
                </button>
             </div>
          </div>
        </article>

        {/* Author Box */}
        <div className="bg-gray-50 p-8 flex items-center gap-6 rounded-sm mb-20 mx-2 md:mx-10">
           <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
              <img src="https://picsum.photos/id/64/200/200" alt="Author" className="w-full h-full object-cover" />
           </div>
           <div>
              <h4 className="font-sans font-bold text-sm uppercase tracking-wider mb-1">Được viết bởi {post.author}</h4>
              <p className="text-sm text-gray-600 font-serif italic">
                 "Thời trang phai tàn, phong cách là mãi mãi." - Biên tập viên thời trang tại Vintro.
              </p>
           </div>
        </div>

      </div>
    </div>
  );
};

export default BlogPostPage;