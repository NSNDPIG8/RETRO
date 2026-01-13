
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, ChevronDown, Shirt, Scissors, Watch, ShoppingBag as BagIcon } from 'lucide-react';
import ReetroLogo from './VintroLogo';
import { useAppSelector, useAppDispatch } from '../redux/hooks';
import { selectTotalCartItems, selectCartTotal, setQuickCartOpen } from '../redux/slices/cartSlice';

interface NavbarProps {
  onOpenSearch: () => void;
  currentUser: { email: string; name?: string; avatar?: string } | null;
  onLogout: () => void;
}

const NavLink = ({ to, children }: { to: string, children?: React.ReactNode }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      className={`relative group flex items-center gap-1 text-[12px] font-bold uppercase tracking-[0.15em] py-2 transition-all duration-300 ${isActive ? 'text-retroRed' : 'text-navy hover:text-retroRed'
        }`}
    >
      {children}
      <span className={`absolute bottom-0 left-0 h-[1px] bg-retroRed transition-all duration-500 ease-out ${isActive ? 'w-full' : 'w-0 group-hover:w-full'
        }`}></span>
    </Link>
  );
};

const Navbar: React.FC<NavbarProps> = ({ onOpenSearch, currentUser, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const dispatch = useAppDispatch();
  const totalItemsCount = useAppSelector(selectTotalCartItems) as number;
  const cartItems = useAppSelector((state) => state.cart.items);
  const cartTotal = useAppSelector(selectCartTotal);
  const isQuickCartOpen = useAppSelector((state) => state.cart.isQuickCartOpen);
  const location = useLocation();

  // Dùng ref để theo dõi số lượng trước đó, giúp nhận diện khi nào thêm mới
  const prevItemsCount = useRef(totalItemsCount);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  // Tự động ẩn Quick Cart sau 3 giây hoặc reset timer nếu thêm sản phẩm mới
  useEffect(() => {
    let timer: any;

    // Chỉ chạy timer đóng nếu Quick Cart ĐANG MỞ (do người dùng chủ động hover/click)
    if (isQuickCartOpen) {
      if (timer) clearTimeout(timer);

      timer = setTimeout(() => {
        dispatch(setQuickCartOpen(false));
      }, 3500);
    }

    // Cập nhật số lượng hiện tại vào ref cho lần so sánh sau
    prevItemsCount.current = totalItemsCount;

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isQuickCartOpen, dispatch]); // Loại bỏ totalItemsCount khỏi dependency array

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ease-in-out border-b 
        ${isScrolled
            ? 'bg-white shadow-sm py-2 border-gray-100'
            : 'bg-white py-4 border-transparent'
          }`}
      >

        {/* Mobile Layout */}
        <div className="md:hidden flex justify-between items-center px-6 h-12">
          <button
            className="text-navy p-2 -ml-2 hover:text-retroRed transition-colors"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={22} strokeWidth={1.5} />
          </button>

          <Link to="/" className="flex items-center">
            <ReetroLogo className="h-7" />
          </Link>

          <div className="flex items-center gap-1">
            <button onClick={onOpenSearch} className="text-navy p-2 hover:text-retroRed transition-colors">
              <Search size={22} strokeWidth={1.5} />
            </button>
            <Link
              to="/cart"
              className="relative text-navy p-2 -mr-2 hover:text-retroRed transition-colors"
            >
              <ShoppingBag size={22} strokeWidth={1.5} />
              {totalItemsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-retroOrange text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-sm">
                  {totalItemsCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:block container mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-center relative h-14">

            {/* Left Nav Menu */}
            <nav className="flex items-center space-x-8 lg:space-x-12 flex-1">
              <NavLink to="/">Trang chủ</NavLink>
              <NavLink to="/about">Giới thiệu</NavLink>

              <div className="relative group/dropdown h-full flex items-center">
                <Link
                  to="/shop"
                  className={`relative group flex items-center gap-1 text-sm font-bold uppercase tracking-[0.15em] py-2 transition-colors duration-300 ${location.pathname.includes('/shop') ? 'text-retroRed' : 'text-gray-900 hover:text-retroRed'
                    }`}
                >
                  Cửa hàng
                  <ChevronDown size={12} className="group-hover/dropdown:rotate-180 transition-transform duration-300" />
                  <span className={`absolute bottom-0 left-0 h-[2px] bg-retroRed transition-all duration-300 ease-out ${location.pathname.includes('/shop') ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}></span>
                </Link>

                <div className="absolute top-full left-0 pt-4 w-64 opacity-0 invisible translate-y-4 group-hover/dropdown:opacity-100 group-hover/dropdown:visible group-hover/dropdown:translate-y-0 transition-all duration-300 ease-out z-50">
                  <div className="bg-white border border-gray-100 shadow-xl rounded-sm overflow-hidden py-2">
                    <div className="px-6 py-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest border-b border-gray-50 mb-1">Danh mục</div>

                    <Link to="/shop?category=Áo" className="flex items-center gap-4 px-6 py-3 text-xs uppercase tracking-widest text-gray-600 hover:text-retroRed hover:bg-gray-50 transition-colors group/item">
                      <span className="p-1.5 bg-gray-100 rounded-full group-hover/item:bg-white group-hover/item:text-retroRed transition-colors"><Shirt size={16} strokeWidth={1.5} /></span>
                      Áo (Tops)
                    </Link>
                    <Link to="/shop?category=Quần" className="flex items-center gap-4 px-6 py-3 text-xs uppercase tracking-widest text-gray-600 hover:text-retroRed hover:bg-gray-50 transition-colors group/item">
                      <span className="p-1.5 bg-gray-100 rounded-full group-hover/item:bg-white group-hover/item:text-retroRed transition-colors"><Scissors size={16} strokeWidth={1.5} /></span>
                      Quần (Bottoms)
                    </Link>
                    <Link to="/shop?category=Túi" className="flex items-center gap-4 px-6 py-3 text-xs uppercase tracking-widest text-gray-600 hover:text-retroRed hover:bg-gray-50 transition-colors group/item">
                      <span className="p-1.5 bg-gray-100 rounded-full group-hover/item:bg-white group-hover/item:text-retroRed transition-colors"><BagIcon size={16} strokeWidth={1.5} /></span>
                      Túi (Bags)
                    </Link>
                    <Link to="/shop?category=Phụ kiện" className="flex items-center gap-4 px-6 py-3 text-xs uppercase tracking-widest text-gray-600 hover:text-retroRed hover:bg-gray-50 transition-colors group/item">
                      <span className="p-1.5 bg-gray-100 rounded-full group-hover/item:bg-white group-hover/item:text-retroRed transition-colors"><Watch size={16} strokeWidth={1.5} /></span>
                      Phụ kiện
                    </Link>
                  </div>
                </div>
              </div>
            </nav>

            {/* Centered Logo */}
            <div className="flex-shrink-0 px-8">
              <Link to="/" className="block">
                <ReetroLogo className={`transition-all duration-500 ${isScrolled ? 'h-10' : 'h-12'}`} />
              </Link>
            </div>

            {/* Right Nav Menu */}
            <nav className="flex items-center justify-end space-x-8 lg:space-x-12 flex-1">
              <NavLink to="/news">Tạp chí</NavLink>
              <NavLink to="/contact">Liên hệ</NavLink>

              <div className="flex items-center gap-6 ml-4 border-l border-gray-200 pl-8">
                <button
                  onClick={onOpenSearch}
                  className="text-navy hover:text-retroRed transition-colors transform hover:scale-110 duration-200"
                  title="Tìm kiếm"
                >
                  <Search size={20} strokeWidth={1.5} />
                </button>

                <div className="relative group flex items-center h-full">
                  <Link
                    to={currentUser ? "/account" : "/login"}
                    className="text-navy hover:text-retroRed transition-colors transform hover:scale-110 duration-200"
                    title="Tài khoản"
                  >
                    <User size={20} strokeWidth={1.5} />
                  </Link>
                  {currentUser && (
                    <div className="absolute top-full right-0 pt-4 w-48 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50">
                      <div className="bg-white border border-gray-100 shadow-xl py-2 rounded-sm overflow-hidden">
                        <p className="px-5 py-3 text-[10px] text-gray-400 uppercase font-bold border-b border-gray-50 tracking-wider">Chào, {currentUser.name}</p>
                        <Link to="/account" className="block px-5 py-2.5 text-[10px] font-bold uppercase hover:bg-gray-50 tracking-widest text-navy hover:text-retroRed">Tài khoản</Link>
                        <button onClick={onLogout} className="w-full text-left px-5 py-2.5 text-[10px] font-bold uppercase text-retroRed hover:bg-gray-50 tracking-widest">Đăng xuất</button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative group flex items-center h-full">
                  <Link
                    to="/cart"
                    className="relative text-navy hover:text-retroRed transition-colors transform hover:scale-110 duration-200"
                    title="Giỏ hàng"
                  >
                    <ShoppingBag size={20} strokeWidth={1.5} />
                    {totalItemsCount > 0 && (
                      <span className="absolute -top-1.5 -right-2 bg-retroOrange text-white text-[9px] font-bold w-4.5 h-4.5 min-w-[18px] flex items-center justify-center rounded-full shadow-sm px-1">
                        {totalItemsCount}
                      </span>
                    )}
                  </Link>

                  {/* Quick Cart Dropdown - Hiển thị khi hover hoặc khi isQuickCartOpen là true */}
                  <div className={`absolute top-full right-0 pt-4 w-[340px] transition-all duration-300 z-[110] 
                    ${isQuickCartOpen ? 'opacity-100 visible translate-y-0 scale-100' : 'opacity-0 invisible translate-y-2 scale-95 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100'}`}
                  >
                    {/* Shadow & Container */}
                    <div className="bg-white border border-gray-100 shadow-2xl p-6 rounded-sm relative before:content-[''] before:absolute before:-top-4 before:left-0 before:w-full before:h-4 before:bg-transparent">
                      <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-2">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-navy">Giỏ hàng của bạn</h4>
                        <span className="text-[10px] font-bold text-gray-400">{totalItemsCount} Sản phẩm</span>
                      </div>

                      {cartItems.length === 0 ? (
                        <div className="py-8 text-center">
                          <ShoppingBag size={32} className="mx-auto text-gray-100 mb-3" />
                          <p className="text-[10px] font-bold uppercase text-gray-300 tracking-widest">Giỏ hàng trống</p>
                        </div>
                      ) : (
                        <>
                          <div className="max-h-64 overflow-y-auto space-y-5 mb-6 custom-scrollbar pr-2">
                            {cartItems.map((item) => (
                              <div key={`${item.id}-${item.selectedSize}`} className="flex gap-4 items-center group/item">
                                <Link to={`/product/${item.id}`} className="w-16 h-20 bg-gray-50 flex-shrink-0 overflow-hidden border border-gray-100">
                                  <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform group-hover/item:scale-110" />
                                </Link>
                                <div className="flex-1 min-w-0">
                                  <Link to={`/product/${item.id}`} className="text-[11px] font-bold text-navy truncate block mb-1 uppercase tracking-tight hover:text-retroRed">{item.name}</Link>
                                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Size: {item.selectedSize}</p>
                                  <p className="text-[11px] font-black text-retroRed mt-1">
                                    {item.quantity} x {item.price.toLocaleString()}đ
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="border-t border-gray-100 pt-5">
                            <div className="flex justify-between items-center mb-6">
                              <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Tổng tiền:</span>
                              <span className="text-lg font-black text-navy">{cartTotal.toLocaleString()}đ</span>
                            </div>
                            <div className="flex gap-2">
                              <Link to="/cart" className="flex-1 bg-white border border-navy text-navy py-3.5 text-[10px] font-black uppercase text-center tracking-widest hover:bg-navy hover:text-white transition-all">Xem giỏ hàng</Link>
                              <Link to="/checkout" className="flex-1 bg-retroOrange text-white py-3.5 text-[10px] font-black uppercase text-center tracking-widest hover:bg-[#CC0000] transition-all shadow-md">Thanh toán</Link>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </nav>
          </div>
        </div>

        {/* Mobile Side Drawer Menu */}
        <div
          className={`fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm transition-opacity duration-500 md:hidden ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
            }`}
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            className={`absolute top-0 left-0 bottom-0 w-[80%] max-w-xs bg-white shadow-2xl transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
              }`}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex flex-col h-full p-8">
              <div className="flex justify-between items-center mb-12">
                <ReetroLogo className="h-8" />
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-navy hover:text-retroRed transition-colors"><X size={24} /></button>
              </div>

              <nav className="flex flex-col space-y-8">
                <Link to="/" className={`text-sm font-black uppercase tracking-[0.2em] transition-colors ${location.pathname === '/' ? 'text-retroRed' : 'text-navy'}`}>Trang chủ</Link>
                <Link to="/about" className={`text-sm font-black uppercase tracking-[0.2em] transition-colors ${location.pathname === '/about' ? 'text-retroRed' : 'text-navy'}`}>Giới thiệu</Link>
                <Link to="/shop" className={`text-sm font-black uppercase tracking-[0.2em] transition-colors ${location.pathname.startsWith('/shop') ? 'text-retroRed' : 'text-navy'}`}>Cửa hàng</Link>
                <Link to="/news" className={`text-sm font-black uppercase tracking-[0.2em] transition-colors ${location.pathname.startsWith('/news') ? 'text-retroRed' : 'text-navy'}`}>Tạp chí</Link>
                <Link to="/contact" className={`text-sm font-black uppercase tracking-[0.2em] transition-colors ${location.pathname === '/contact' ? 'text-retroRed' : 'text-navy'}`}>Liên hệ</Link>
              </nav>

              <div className="mt-auto pt-10 border-t border-gray-100">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Kết nối</p>
                <p className="text-xs font-black mb-2 text-navy">090 143 44 78</p>
                <p className="text-xs font-black text-navy">reetrovn@gmail.com</p>
                <div className="flex gap-4 mt-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Facebook</span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Instagram</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;
