# FULL CODE - CHECKOUT VÀ GỬI EMAIL

## 📁 1. CHECKOUT PAGE - src/pages/CheckoutPage.tsx

```tsx

import React, { useState, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../redux/hooks';
import {
  Minus,
  Plus,
  ChevronDown,
  CreditCard,
  Truck,
  Loader2,
  ShieldCheck,
  ArrowRight,
  Info,
  CheckCircle2,
  Trash2,
  Check
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { mockApi } from '../utils/mockApi';
import { useMutation } from '../hooks/useMutation';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { clearCart, selectCartTotal } from '../redux/slices/cartSlice';

interface Province {
  code: string;
  name: string;
}

interface District {
  code: string;
  name: string;
}

interface Ward {
  code: string;
  name: string;
}

const CheckoutPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const cartTotal = useAppSelector(selectCartTotal);

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank' | 'paypal'>('cod');
  const [couponCode, setCouponCode] = useState('');
  const navigate = useNavigate();

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    province: '',
    district: '',
    ward: ''
  });

  // Province/City API states
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);

  // Success state
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  // Form validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch provinces on mount
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        setLoadingProvinces(true);
        const response = await fetch('https://provinces.open-api.vn/api/p/');
        const data = await response.json();
        setProvinces(data);
      } catch (error) {
        console.error('Error fetching provinces:', error);
        // Fallback data if API fails
        setProvinces([
          { code: '79', name: 'Thành phố Hồ Chí Minh' },
          { code: '01', name: 'Thành phố Hà Nội' },
          { code: '48', name: 'Thành phố Đà Nẵng' },
          { code: '92', name: 'Thành phố Cần Thơ' },
        ]);
      } finally {
        setLoadingProvinces(false);
      }
    };

    fetchProvinces();
  }, []);

  // Load user data on mount (pre-fill form, nhưng khách hàng có thể chỉnh sửa)
  // Email cuối cùng được gửi sẽ là email từ form checkout, không phải email của user
  useEffect(() => {
    const user = mockApi.getCurrentUser();
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '', // Pre-fill, nhưng khách hàng có thể thay đổi
        phone: user.phone || ''
      }));
    }
  }, []);

  // Fetch districts when province changes
  useEffect(() => {
    if (formData.province) {
      const fetchDistricts = async () => {
        try {
          setLoadingDistricts(true);
          setFormData(prev => ({ ...prev, district: '', ward: '' }));
          setDistricts([]);
          setWards([]);
          const response = await fetch(`https://provinces.open-api.vn/api/p/${formData.province}?depth=2`);
          const data = await response.json();
          setDistricts(data.districts || []);
        } catch (error) {
          console.error('Error fetching districts:', error);
          setDistricts([]);
        } finally {
          setLoadingDistricts(false);
        }
      };
      fetchDistricts();
    }
  }, [formData.province]);

  // Fetch wards when district changes
  useEffect(() => {
    if (formData.district) {
      const fetchWards = async () => {
        try {
          setLoadingWards(true);
          setFormData(prev => ({ ...prev, ward: '' }));
          setWards([]);
          const response = await fetch(`https://provinces.open-api.vn/api/d/${formData.district}?depth=2`);
          const data = await response.json();
          setWards(data.wards || []);
        } catch (error) {
          console.error('Error fetching wards:', error);
          setWards([]);
        } finally {
          setLoadingWards(false);
        }
      };
      fetchWards();
    }
  }, [formData.district]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Vui lòng nhập họ và tên';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Vui lòng nhập số điện thoại';
    } else if (!/^[0-9]{10,11}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Số điện thoại không hợp lệ';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Vui lòng nhập email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email không hợp lệ';
    }
    if (!formData.province) {
      newErrors.province = 'Vui lòng chọn tỉnh/thành phố';
    }
    if (!formData.district) {
      newErrors.district = 'Vui lòng chọn quận/huyện';
    }
    if (!formData.ward) {
      newErrors.ward = 'Vui lòng chọn phường/xã';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Vui lòng nhập địa chỉ chi tiết';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const { mutate: placeOrder, isLoading } = useMutation(mockApi.createOrder, {
    onSuccess: (data: any) => {
      dispatch(clearCart());
      setOrderId(data._id || data.id || '');
      setOrderSuccess(true);
      // Auto redirect after 5 seconds
      setTimeout(() => {
        navigate('/account');
      }, 5000);
    },
    onError: (err: any) => {
      alert(`Đặt hàng thất bại: ${err.message || 'Vui lòng thử lại sau.'}`);
    }
  });

  const handlePlaceOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (cartItems.length === 0) return;

    const currentUser = mockApi.getCurrentUser();
    if (!currentUser) {
      alert("Vui lòng đăng nhập để tiến hành thanh toán.");
      navigate('/login');
      return;
    }

    if (!validateForm()) {
      return;
    }

    // Build full address
    const provinceName = provinces.find(p => p.code === formData.province)?.name || '';
    const districtName = districts.find(d => d.code === formData.district)?.name || '';
    const wardName = wards.find(w => w.code === formData.ward)?.name || '';
    const fullAddress = `${formData.address}, ${wardName}, ${districtName}, ${provinceName}`;

    // Email từ form checkout sẽ được sử dụng để gửi email xác nhận
    placeOrder({
      userId: currentUser.id,
      items: cartItems,
      total: cartTotal,
      shippingAddress: fullAddress,
      city: provinceName,
      phone: formData.phone,
      name: formData.name,
      email: formData.email, // Email từ form checkout - sẽ được gửi email xác nhận đến địa chỉ này
      paymentMethod: paymentMethod
    });
  };

  if (cartItems.length === 0 && !isLoading && !orderSuccess) {
    return (
      <div className="container mx-auto px-4 py-40 text-center animate-fade-in">
        <div className="max-w-md mx-auto">
          <h2 className="text-2xl font-display font-bold mb-4 uppercase tracking-tight">Giỏ hàng của bạn đang trống</h2>
          <p className="text-gray-500 mb-8 font-serif italic">Có vẻ như bạn chưa chọn được món đồ ưng ý nào cho bộ sưu tập của mình.</p>
          <Link to="/shop" className="inline-block bg-black text-white px-10 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-retroRed transition-colors">
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    );
  }

  // Success screen
  if (orderSuccess) {
    return (
      <div className="bg-white min-h-screen pt-32 pb-24 font-sans text-[#1A1A1A]">
        <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-12 text-center animate-fade-in">
            <div className="mb-6 inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500 text-white">
              <Check size={48} />
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-green-600 mb-4 uppercase tracking-tight">
              Đặt hàng thành công!
            </h1>
            <p className="text-lg text-gray-700 mb-2">
              Cảm ơn bạn đã đặt hàng tại Reetro
            </p>
            {orderId && (
              <p className="text-sm text-gray-500 mb-8">
                Mã đơn hàng: <span className="font-bold text-gray-700">{orderId}</span>
              </p>
            )}
            <div className="bg-white rounded-lg p-6 mb-8 text-left">
              <p className="text-sm text-gray-600 mb-4">
                <strong>📧 Email xác nhận đã được gửi đến:</strong> {formData.email}
              </p>
              <p className="text-xs text-gray-500">
                Vui lòng kiểm tra hộp thư của bạn để xem chi tiết đơn hàng. Chúng tôi sẽ xử lý đơn hàng của bạn trong thời gian sớm nhất.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/account"
                className="inline-block bg-black text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-retroRed transition-colors"
              >
                Xem đơn hàng
              </Link>
              <Link
                to="/shop"
                className="inline-block bg-gray-200 text-black px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-gray-300 transition-colors"
              >
                Tiếp tục mua sắm
              </Link>
            </div>
            <p className="text-xs text-gray-400 mt-6 italic">
              Bạn sẽ được tự động chuyển hướng sau 5 giây...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PayPalScriptProvider options={{ clientId: "test", currency: "USD" }}>
      <div className="bg-white min-h-screen pt-32 pb-24 font-sans text-[#1A1A1A]">
        {isLoading && (
          <div className="fixed inset-0 z-[200] bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center animate-fade-in">
            <Loader2 size={48} className="animate-spin text-retroRed mb-4" />
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-gray-700">Đang xử lý đơn hàng...</p>
            <p className="text-[10px] text-gray-500 mt-2">Vui lòng đợi trong giây lát</p>
          </div>
        )}

        <div className="container mx-auto px-6 lg:px-12 max-w-7xl">

          <div className="mb-16 text-center">
            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-gray-400 block mb-2">Secure Checkout</span>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-[#1A1A1A] mb-4 uppercase tracking-tight">Thanh toán</h1>
            <div className="w-16 h-0.5 bg-black mx-auto mb-6"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">

            {/* LEFT: Shipping & Payment Info */}
            <div className="lg:col-span-7 space-y-12">

              <section className="animate-fade-in">
                <div className="flex justify-between items-baseline border-b border-gray-100 pb-4 mb-8">
                  <h2 className="text-lg font-bold text-[#1A1A1A] uppercase tracking-widest">1. Thông tin giao hàng</h2>
                  <span className="text-[10px] text-gray-400 font-bold italic">* Bắt buộc</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-widest">Họ và tên *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="Nguyễn Văn A"
                      className={`w-full border px-5 py-4 text-sm font-medium focus:outline-none focus:border-black transition-all bg-[#FAFAFA] focus:bg-white ${
                        errors.name ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {errors.name && (
                      <p className="text-[10px] text-red-500 mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-widest">Số điện thoại *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      placeholder="0901 234 567"
                      className={`w-full border px-5 py-4 text-sm font-medium focus:outline-none focus:border-black transition-all bg-[#FAFAFA] focus:bg-white ${
                        errors.phone ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[10px] text-red-500 mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-widest">Địa chỉ email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      placeholder="example@reetro.vn"
                      className={`w-full border px-5 py-4 text-sm font-medium focus:outline-none focus:border-black transition-all bg-[#FAFAFA] focus:bg-white ${
                        errors.email ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[10px] text-red-500 mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-widest">
                      Tỉnh/Thành phố *
                      {loadingProvinces && <span className="ml-2 text-[9px] text-gray-400">(Đang tải...)</span>}
                    </label>
                    <div className="relative">
                      <select
                        name="province"
                        value={formData.province}
                        onChange={handleInputChange}
                        disabled={loadingProvinces}
                        className={`w-full border px-5 py-4 text-sm font-bold focus:outline-none focus:border-black appearance-none bg-[#FAFAFA] cursor-pointer transition-all ${
                          errors.province ? 'border-red-400' : 'border-gray-200'
                        } ${loadingProvinces ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <option value="">-- Chọn tỉnh/thành phố --</option>
                        {provinces.map((province) => (
                          <option key={province.code} value={province.code}>
                            {province.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                    {errors.province && (
                      <p className="text-[10px] text-red-500 mt-1">{errors.province}</p>
                    )}
                  </div>

                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-widest">
                      Quận/Huyện *
                      {loadingDistricts && formData.province && <span className="ml-2 text-[9px] text-gray-400">(Đang tải...)</span>}
                    </label>
                    <div className="relative">
                      <select
                        name="district"
                        value={formData.district}
                        onChange={handleInputChange}
                        disabled={!formData.province || loadingDistricts}
                        className={`w-full border px-5 py-4 text-sm font-bold focus:outline-none focus:border-black appearance-none bg-[#FAFAFA] cursor-pointer transition-all ${
                          errors.district ? 'border-red-400' : 'border-gray-200'
                        } ${!formData.province || loadingDistricts ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <option value="">-- Chọn quận/huyện --</option>
                        {districts.map((district) => (
                          <option key={district.code} value={district.code}>
                            {district.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                    {errors.district && (
                      <p className="text-[10px] text-red-500 mt-1">{errors.district}</p>
                    )}
                  </div>

                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-widest">
                      Phường/Xã *
                      {loadingWards && formData.district && <span className="ml-2 text-[9px] text-gray-400">(Đang tải...)</span>}
                    </label>
                    <div className="relative">
                      <select
                        name="ward"
                        value={formData.ward}
                        onChange={handleInputChange}
                        disabled={!formData.district || loadingWards}
                        className={`w-full border px-5 py-4 text-sm font-bold focus:outline-none focus:border-black appearance-none bg-[#FAFAFA] cursor-pointer transition-all ${
                          errors.ward ? 'border-red-400' : 'border-gray-200'
                        } ${!formData.district || loadingWards ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <option value="">-- Chọn phường/xã --</option>
                        {wards.map((ward) => (
                          <option key={ward.code} value={ward.code}>
                            {ward.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                    {errors.ward && (
                      <p className="text-[10px] text-red-500 mt-1">{errors.ward}</p>
                    )}
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-widest">Địa chỉ chi tiết *</label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                      placeholder="Số nhà, tên đường..."
                      className={`w-full border px-5 py-4 text-sm font-medium focus:outline-none focus:border-black transition-all bg-[#FAFAFA] focus:bg-white ${
                        errors.address ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {errors.address && (
                      <p className="text-[10px] text-red-500 mt-1">{errors.address}</p>
                    )}
                  </div>
                </div>
              </section>

              <section className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
                <div className="border-b border-gray-100 pb-4 mb-8">
                  <h2 className="text-lg font-bold text-[#1A1A1A] uppercase tracking-widest">2. Phương thức thanh toán</h2>
                </div>

                <div className="space-y-4">
                  {[
                    { id: 'cod', label: 'Thanh toán khi nhận hàng (COD)', icon: <Truck size={20} className="text-gray-400" />, desc: 'Thanh toán bằng tiền mặt khi shipper giao hàng.' },
                    { id: 'bank', label: 'Chuyển khoản ngân hàng', icon: <CreditCard size={20} className="text-gray-400" />, desc: 'Chuyển khoản trực tiếp vào số tài khoản của Reetro.' },
                    { id: 'paypal', label: 'Thanh toán qua PayPal', icon: <img src="https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_37x23.jpg" alt="PayPal" className="h-4" />, desc: 'Thanh toán an toàn qua cổng PayPal quốc tế.' }
                  ].map((method) => (
                    <div
                      key={method.id}
                      className={`border transition-all duration-300 ${paymentMethod === method.id ? 'border-black bg-gray-50' : 'border-gray-100 hover:border-gray-300'}`}
                    >
                      <label className="flex items-start gap-4 p-5 cursor-pointer w-full">
                        <input
                          type="radio"
                          name="payment"
                          className="mt-1 w-4 h-4 accent-black"
                          checked={paymentMethod === method.id}
                          onChange={() => setPaymentMethod(method.id as any)}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-sm font-bold uppercase tracking-wide text-navy">{method.label}</span>
                            {method.icon}
                          </div>
                          <p className="text-xs text-gray-400 font-serif italic">{method.desc}</p>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>

                {paymentMethod === 'paypal' && (
                  <div className="mt-8 animate-fade-in">
                    <div className="bg-blue-50/50 p-6 border border-blue-100 rounded-sm mb-6 flex gap-4 items-start">
                      <Info size={18} className="text-blue-500 mt-0.5" />
                      <p className="text-xs text-blue-600 leading-relaxed">Bạn sẽ được chuyển hướng sang trang thanh toán của PayPal để hoàn tất giao dịch một cách bảo mật.</p>
                    </div>
                    <PayPalButtons
                      style={{ layout: "vertical", shape: "rect", label: "pay" }}
                      createOrder={(data, actions) => {
                        return actions.order.create({
                          intent: 'CAPTURE',
                          purchase_units: [{
                            amount: {
                              currency_code: 'USD',
                              value: (cartTotal / 25000).toFixed(2) // Mock conversion VND to USD
                            }
                          }]
                        });
                      }}
                      onApprove={(data, actions) => {
                        return actions.order!.capture().then(async (details) => {
                          // Validate form before placing order
                          if (!validateForm()) {
                            alert('Vui lòng điền đầy đủ thông tin giao hàng.');
                            return;
                          }
                          handlePlaceOrder();
                        });
                      }}
                      onError={(err) => {
                        console.error('PayPal Error:', err);
                        alert('Có lỗi xảy ra khi thanh toán PayPal. Vui lòng thử lại.');
                      }}
                    />
                  </div>
                )}
              </section>

              <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 border-t border-gray-50 pt-8">
                <ShieldCheck size={16} />
                <span>Mọi giao dịch đều được mã hóa và bảo mật tuyệt đối</span>
              </div>
            </div>

            {/* RIGHT: Order Summary Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-32">
              <div className="bg-[#FAFAFA] border border-gray-200 p-8 md:p-10 rounded-sm shadow-sm">
                <h2 className="text-xl font-display font-bold uppercase mb-8 text-[#1A1A1A] tracking-tight border-b border-gray-200 pb-5 flex justify-between items-center">
                  Đơn hàng của bạn
                  <span className="text-xs font-bold text-gray-400 font-sans tracking-widest">{cartItems.length} Món</span>
                </h2>

                <div className="mb-8 space-y-6 max-h-[350px] overflow-y-auto pr-3 custom-scrollbar">
                  {cartItems.map((item) => (
                    <div key={`${item.id}-${item.selectedSize}`} className="flex justify-between items-start gap-4 group">
                      <div className="flex gap-4">
                        <div className="w-16 h-20 bg-white border border-gray-100 flex-shrink-0 rounded-sm overflow-hidden relative">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                        </div>
                        <div className="flex-1">
                          <p className="text-[11px] font-bold text-navy mb-1 leading-snug line-clamp-2 uppercase tracking-tight">{item.name}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-3">Size: {item.selectedSize}</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-navy">{(item.price * item.quantity).toLocaleString()}đ</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex flex-col gap-3">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Mã giảm giá</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="VINTRO20"
                        className="flex-1 bg-white border border-gray-300 px-4 py-3 text-xs focus:outline-none focus:border-black uppercase font-bold tracking-widest"
                      />
                      <button type="button" className="bg-gray-200 text-black px-6 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-all">Áp dụng</button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-200 pt-8 mb-8">
                  <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-widest">
                    <span>Tạm tính</span>
                    <span className="text-navy">{cartTotal.toLocaleString()}đ</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-widest">
                    <span>Giao hàng</span>
                    <span className="text-green-600">Miễn phí</span>
                  </div>
                  <div className="flex justify-between items-center pt-6 border-t border-gray-200 mt-4">
                    <span className="text-sm font-bold text-navy uppercase tracking-[0.2em]">Tổng cộng</span>
                    <span className="text-2xl font-black text-retroRed tracking-tighter">{cartTotal.toLocaleString()}đ</span>
                  </div>
                </div>

                {paymentMethod !== 'paypal' && (
                  <button
                    type="button"
                    onClick={() => handlePlaceOrder()}
                    disabled={isLoading}
                    className="w-full bg-[#CC0000] text-white py-5 text-xs font-bold uppercase tracking-[0.3em] transition-all duration-300 flex items-center justify-center gap-3 shadow-xl hover:bg-[#a31a1a] active:scale-[0.98] disabled:opacity-50"
                  >
                    Xác nhận đơn hàng <ArrowRight size={16} />
                  </button>
                )}

                <div className="mt-8 flex flex-col items-center gap-4 text-center">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
                    <CheckCircle2 size={12} />
                    Dự kiến nhận hàng: 2-3 ngày
                  </div>
                  <p className="text-[10px] text-gray-400 italic font-serif leading-relaxed">
                    Bằng cách đặt hàng, bạn đồng ý với các điều khoản <br /> và chính sách bảo mật của Reetro.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PayPalScriptProvider>
  );
};

export default CheckoutPage;
```

---

## 📁 2. SEND EMAIL UTILITY - backend/utils/sendOrderEmail.js

```javascript
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const sendOrderEmail = async (order) => {
  try {
    // Validate email configuration
    if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
      console.warn('⚠️ Email configuration not found. Skipping email send.');
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
      }
    });

    const itemsHtml = order.orderItems.map(item => `
      <tr>
        <td style="padding:12px; border-bottom:1px solid #eee;">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="${item.image}" alt="${item.name}" style="width:60px; height:60px; object-fit:cover; border-radius:4px;" />
            <div>
              <div style="font-weight:bold; color:#1A1A1A; margin-bottom:4px;">${item.name}</div>
              ${item.selectedSize ? `<div style="font-size:12px; color:#666;">Size: ${item.selectedSize}</div>` : ''}
            </div>
          </div>
        </td>
        <td style="padding:12px; text-align:center; border-bottom:1px solid #eee; color:#666;">${item.amount}</td>
        <td style="padding:12px; text-align:right; border-bottom:1px solid #eee; font-weight:bold; color:#1A1A1A;">${item.price.toLocaleString('vi-VN')}₫</td>
      </tr>
    `).join('');

    const paymentMethodText = {
      'cod': 'Thanh toán khi nhận hàng (COD)',
      'bank': 'Chuyển khoản ngân hàng',
      'paypal': 'Thanh toán qua PayPal',
      'vnpay': 'Thanh toán qua VNPay'
    };

    const paymentInfo = order.paymentMethod === 'bank'
      ? `
        <div style="background:#f5f5f5; padding:16px; border-radius:8px; margin-top:16px;">
          <p style="font-weight:bold; margin-bottom:8px; color:#1A1A1A;">Thông tin chuyển khoản:</p>
          <p style="margin:4px 0; color:#666;">Ngân hàng: <strong>Vietcombank</strong></p>
          <p style="margin:4px 0; color:#666;">Số TK: <strong>0123456789</strong></p>
          <p style="margin:4px 0; color:#666;">Chủ TK: <strong>REETRO COMPANY</strong></p>
          <p style="margin-top:12px; font-size:12px; color:#999;">Vui lòng chuyển khoản với nội dung: <strong>${order._id}</strong></p>
        </div>
      `
      : `<p style="margin-top:16px; color:#666;">${paymentMethodText[order.paymentMethod] || 'Thanh toán khi nhận hàng'}</p>`;

    const orderStatus = {
      'pending': 'Đang chờ xử lý',
      'shipping': 'Đang giao hàng',
      'completed': 'Đã hoàn thành',
      'cancelled': 'Đã hủy',
      'failed': 'Thất bại'
    };

    await transporter.sendMail({
      from: `"Reetro Shop" <${process.env.MAIL_USER}>`,
      to: order.shippingAddress.email,
      subject: `🎉 Đặt hàng thành công - Mã đơn: ${order._id}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Xác nhận đơn hàng</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background: white; border-radius: 8px; padding: 32px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid #1A1A1A;">
              <h1 style="color: #1A1A1A; margin: 0; font-size: 28px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px;">Reetro</h1>
              <h2 style="color: #CC0000; margin: 16px 0 0 0; font-size: 20px; font-weight: bold;">🎉 Đặt hàng thành công!</h2>
            </div>

            <!-- Order Info -->
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
              <p style="margin: 0 0 8px 0; color: #666; font-size: 14px;">
                <strong style="color: #1A1A1A;">Mã đơn hàng:</strong> <span style="font-weight: bold; color: #CC0000; font-size: 16px;">${order._id}</span>
              </p>
              <p style="margin: 8px 0; color: #666; font-size: 14px;">
                <strong style="color: #1A1A1A;">Ngày đặt hàng:</strong> ${new Date(order.createdAt).toLocaleString('vi-VN')}
              </p>
              <p style="margin: 8px 0 0 0; color: #666; font-size: 14px;">
                <strong style="color: #1A1A1A;">Trạng thái:</strong> <span style="color: #1A1A1A; font-weight: bold;">${orderStatus[order.status] || 'Đang chờ xử lý'}</span>
              </p>
            </div>

            <!-- Shipping Address -->
            <div style="margin-bottom: 24px;">
              <h3 style="color: #1A1A1A; font-size: 16px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px;">Thông tin giao hàng</h3>
              <div style="background: #f9f9f9; padding: 16px; border-radius: 8px;">
                <p style="margin: 4px 0; color: #666;"><strong style="color: #1A1A1A;">Người nhận:</strong> ${order.shippingAddress.fullName}</p>
                <p style="margin: 4px 0; color: #666;"><strong style="color: #1A1A1A;">Điện thoại:</strong> ${order.shippingAddress.phone}</p>
                <p style="margin: 4px 0; color: #666;"><strong style="color: #1A1A1A;">Email:</strong> ${order.shippingAddress.email}</p>
                <p style="margin: 4px 0; color: #666;"><strong style="color: #1A1A1A;">Địa chỉ:</strong> ${order.shippingAddress.address}</p>
                <p style="margin: 4px 0 0 0; color: #666;"><strong style="color: #1A1A1A;">Tỉnh/Thành phố:</strong> ${order.shippingAddress.city}</p>
              </div>
            </div>

            <!-- Order Items -->
            <div style="margin-bottom: 24px;">
              <h3 style="color: #1A1A1A; font-size: 16px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px;">Chi tiết đơn hàng</h3>
              <table style="width: 100%; border-collapse: collapse; background: white;">
                <thead>
                  <tr style="background: #1A1A1A; color: white;">
                    <th style="padding: 12px; text-align: left; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Sản phẩm</th>
                    <th style="padding: 12px; text-align: center; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Số lượng</th>
                    <th style="padding: 12px; text-align: right; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
            </div>

            <!-- Payment Info -->
            <div style="margin-bottom: 24px;">
              <h3 style="color: #1A1A1A; font-size: 16px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px;">Phương thức thanh toán</h3>
              ${paymentInfo}
            </div>

            <!-- Total -->
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd;">
                <span style="color: #666; font-size: 14px;">Tạm tính:</span>
                <span style="color: #1A1A1A; font-weight: bold; font-size: 14px;">${order.itemsPrice.toLocaleString('vi-VN')}₫</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd;">
                <span style="color: #666; font-size: 14px;">Phí vận chuyển:</span>
                <span style="color: #1A1A1A; font-weight: bold; font-size: 14px;">Miễn phí</span>
              </div>
              <div style="display: flex; justify-content: space-between; padding-top: 12px; border-top: 2px solid #1A1A1A;">
                <span style="color: #1A1A1A; font-weight: bold; font-size: 18px; text-transform: uppercase; letter-spacing: 1px;">Tổng cộng:</span>
                <span style="color: #CC0000; font-weight: bold; font-size: 24px;">${order.totalPrice.toLocaleString('vi-VN')}₫</span>
              </div>
            </div>

            <!-- Footer -->
            <div style="text-align: center; padding-top: 24px; border-top: 1px solid #eee; color: #999; font-size: 12px;">
              <p style="margin: 0 0 8px 0;">Cảm ơn bạn đã mua sắm tại Reetro!</p>
              <p style="margin: 0;">Chúng tôi sẽ xử lý đơn hàng của bạn trong thời gian sớm nhất.</p>
              <p style="margin: 16px 0 0 0; font-size: 11px; color: #ccc;">
                Nếu có bất kỳ thắc mắc nào, vui lòng liên hệ với chúng tôi qua email hoặc hotline.
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    });

    console.log(`✅ Email đã được gửi thành công đến ${order.shippingAddress.email}`);
  } catch (error) {
    console.error('❌ Lỗi gửi email:', error);
    throw error;
  }
};

export default sendOrderEmail;
```

---

## 📁 3. ORDER SERVICE (Phần createOrder) - backend/src/services/OrderService.js

```javascript
import sendOrderEmail from '../../utils/sendOrderEmail.js';

const createOrder = (newOrder) => {
    return new Promise(async (resolve, reject) => {
        const { orderItems, paymentMethod, fullName, address, city, phone, email, user, isPaid, transactionId } = newOrder;
        try {
            if (!orderItems || orderItems.length === 0) {
                return resolve({ status: 'ERR', message: 'Giỏ hàng rỗng' });
            }

            // Validate email từ form checkout - bắt buộc phải có
            if (!email || !email.trim()) {
                return resolve({ status: 'ERR', message: 'Email giao hàng không được để trống' });
            }

            let calculatedTotal = 0;
            const verifiedItems = [];
            
            const paidStatus = isPaid === true || isPaid === 'true';

            for (const item of orderItems) {
                let itemPrice = 0;
                let itemName = "";
                let itemImage = "";

                if (mongoose.Types.ObjectId.isValid(item.product)) {
                    const productCheck = await Product.findById(item.product);
                    if (!productCheck) {
                        return resolve({ status: 'ERR', message: `Sản phẩm ${item.name} không còn tồn tại` });
                    }
                    
                    if (productCheck.countInStock < item.amount) {
                        return resolve({ status: 'ERR', message: `Sản phẩm ${productCheck.name} đã hết hàng hoặc không đủ số lượng` });
                    }
                    
                    await Product.findByIdAndUpdate(item.product, {
                        $inc: { countInStock: -item.amount, selled: +item.amount }
                    });
                    
                    itemPrice = productCheck.price;
                    itemName = productCheck.name;
                    itemImage = productCheck.image;
                } else {
                    return resolve({ status: 'ERR', message: 'ID sản phẩm không hợp lệ' });
                }

                calculatedTotal += itemPrice * item.amount;
                verifiedItems.push({
                    name: itemName,
                    amount: item.amount,
                    image: itemImage,
                    price: itemPrice,
                    product: item.product,
                    selectedSize: item.selectedSize
                });
            }

            const createdOrder = await Order.create({
                orderItems: verifiedItems,
                shippingAddress: { fullName, address, city, phone, email },
                paymentMethod,
                itemsPrice: calculatedTotal,
                totalPrice: calculatedTotal,
                user: user,
                isPaid: paidStatus,
                paidAt: paidStatus ? new Date() : null,
                transactionId: transactionId || '',
                status: 'pending'
            });

            if (createdOrder) {
                // Send confirmation email to customer
                try {
                    await sendOrderEmail(createdOrder);
                    console.log(`✅ Email đã được gửi đến ${email} cho đơn hàng ${createdOrder._id}`);
                } catch (emailError) {
                    console.error(`❌ Lỗi gửi email cho đơn hàng ${createdOrder._id}:`, emailError.message);
                    // Don't fail the order if email fails
                }
                
                resolve({ status: 'OK', message: 'Đặt hàng thành công', data: createdOrder });
            }
        } catch (e) { reject(e); }
    });
};
```

---

## 📁 4. MOCK API (Phần createOrder) - src/utils/mockApi.ts

```typescript
createOrder: async (orderData: any): Promise<Order> => {
    try {
        const payload = {
            orderItems: orderData.items.map((item: any) => ({
                name: item.name,
                amount: item.quantity,
                image: item.image,
                price: item.price,
                product: item.id,
                selectedSize: item.selectedSize || ''
            })),
            fullName: orderData.name || mockApi.getCurrentUser()?.name || "Guest",
            address: orderData.shippingAddress,
            city: orderData.city || "HCM",
            phone: orderData.phone || mockApi.getCurrentUser()?.phone || "0000000000",
            email: orderData.email, // Email từ form checkout - bắt buộc phải có
            paymentMethod: orderData.paymentMethod,
            itemsPrice: orderData.total,
            shippingPrice: 0,
            totalPrice: orderData.total,
            user: orderData.userId || mockApi.getCurrentUser()?.id,
            isPaid: orderData.isPaid || true,
            transactionId: orderData.transactionId || ''
        };

        const res: any = await axiosClient.post('/order/create', payload);
        if (res.status === 'OK') {
            return res.data;
        } else {
            throw new Error(res.message);
        }

    } catch (e) {
        throw e;
    }
},
```

---

## 📁 5. PACKAGE.JSON - backend/package.json

Đảm bảo có nodemailer trong dependencies:

```json
{
  "dependencies": {
    "nodemailer": "^6.9.8",
    "dotenv": "^17.2.3",
    // ... other dependencies
  }
}
```

---

## 📁 6. FILE .ENV - backend/.env

Thêm vào file `.env`:

```env
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-password
```

**Lưu ý:** Nếu sử dụng Gmail, cần tạo App Password:
1. Vào Google Account → Security
2. Bật 2-Step Verification
3. Tạo App Password cho ứng dụng
4. Dùng App Password thay vì mật khẩu thường

---

## ✅ TÓM TẮT CÁC TÍNH NĂNG

1. ✅ **API Tỉnh/Thành phố**: Lấy danh sách tỉnh, quận/huyện, phường/xã từ API
2. ✅ **Validation Form**: Kiểm tra đầy đủ thông tin trước khi đặt hàng
3. ✅ **Gửi Email**: Tự động gửi email xác nhận đến email khách hàng nhập ở form checkout
4. ✅ **UI/UX**: Loading states, success screen, error handling
5. ✅ **Payment Methods**: COD, Bank Transfer, PayPal

---

## 🚀 CÁCH SỬ DỤNG

1. Copy code CheckoutPage.tsx vào `src/pages/CheckoutPage.tsx`
2. Copy code sendOrderEmail.js vào `backend/utils/sendOrderEmail.js`
3. Cập nhật phần createOrder trong OrderService.js
4. Cập nhật phần createOrder trong mockApi.ts
5. Cài đặt nodemailer: `cd backend && npm install nodemailer`
6. Thêm cấu hình email vào `backend/.env`
7. Chạy ứng dụng và test!
