
import React, { useState, useEffect, useRef } from 'react';
import { User, Order } from '../AuthPage/types';
import { Navigate, Link } from 'react-router-dom';
import { 
  Loader2, AlertCircle, Camera, Shield, 
  LayoutDashboard, Package, LogOut, User as UserIcon, 
  MapPin, X, Save, Edit3, ChevronRight,
  AlertTriangle, CreditCard, Clock, Eye, CheckCircle2, Truck
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchUserOrders, cancelOrder, updateShippingAddress } from '../redux/slices/oderSlice';
import { updateProfile } from '../redux/slices/authSlice';

const CANCEL_REASONS = [
    "Thay đổi ý định mua hàng",
    "Tìm thấy nơi khác giá tốt hơn",
    "Đặt nhầm kích thước/màu sắc",
    "Thời gian giao hàng quá lâu",
    "Thông tin đơn hàng bị sai",
    "Khác"
];

// --- Sub-components ---

const OrderStatusStepper: React.FC<{ status: string }> = ({ status }) => {
    const steps = [
        { key: 'pending', label: 'Chờ xác nhận', icon: Clock },
        { key: 'shipping', label: 'Đang giao', icon: Truck },
        { key: 'completed', label: 'Đã giao', icon: CheckCircle2 },
    ];

    if (status === 'cancelled') {
        return (
            <div className="flex items-center justify-center p-6 bg-red-50 rounded-sm border border-red-100">
                <div className="flex flex-col items-center text-retroRed">
                    <X size={24} className="mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Đơn hàng đã hủy</span>
                </div>
            </div>
        );
    }

    const currentIndex = steps.findIndex(s => s.key === status);
    
    return (
        <div className="flex items-center justify-between w-full px-4 py-8 relative">
            {/* Background Line */}
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gray-100 -translate-y-1/2 z-0"></div>
            
            {steps.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = idx <= currentIndex || status === 'completed';
                const isCurrent = step.key === status;

                return (
                    <div key={step.key} className="relative z-10 flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                            isCompleted ? 'bg-black border-black text-white' : 'bg-white border-gray-100 text-gray-300'
                        } ${isCurrent ? 'ring-4 ring-gray-50 shadow-lg' : ''}`}>
                            <Icon size={18} />
                        </div>
                        <span className={`mt-3 text-[9px] font-black uppercase tracking-widest ${
                            isCompleted ? 'text-black' : 'text-gray-300'
                        }`}>
                            {step.label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
};

const OrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const configs: Record<string, { label: string; class: string }> = {
      pending: { label: 'Chờ xác nhận', class: 'bg-blue-50 text-blue-600 border-blue-100' },
      shipping: { label: 'Đang giao hàng', class: 'bg-orange-50 text-orange-600 border-orange-100' },
      completed: { label: 'Hoàn thành', class: 'bg-green-50 text-green-600 border-green-100' },
      cancelled: { label: 'ĐÃ HỦY', class: 'bg-red-50 text-retroRed border-red-100' },
    };
    const config = configs[status] || { label: status, class: 'bg-gray-50 text-gray-600 border-gray-100' };
    return (
      <span className={`px-2.5 py-1 border text-[9px] font-black uppercase tracking-widest rounded-sm ${config.class}`}>
        {config.label}
      </span>
    );
};

const OrderDetailModal: React.FC<{ order: Order; onClose: () => void }> = ({ order, onClose }) => (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-white rounded-sm shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh] border border-gray-100">
            <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-navy flex items-center gap-4">
                    <Package size={18} className="text-retroRed"/> Mã đơn: #{order._id?.slice(-6).toUpperCase()}
                </h3>
                <button onClick={onClose} className="text-gray-400 hover:text-black transition-colors"><X size={20} /></button>
            </div>
            
            <div className="p-8 overflow-y-auto custom-scrollbar space-y-10 bg-white">
                {/* Stepper Logic */}
                <div className="mb-10 border-b border-gray-50 pb-8">
                    <OrderStatusStepper status={order.status} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="flex items-start gap-4">
                            <MapPin size={18} className="text-gray-300 mt-1" />
                            <div>
                                <h4 className="text-[9px] font-black uppercase text-gray-400 tracking-[0.2em] mb-2">Địa chỉ nhận hàng</h4>
                                <p className="text-xs font-black text-navy uppercase">{order.shippingAddress.fullName}</p>
                                <p className="text-[11px] text-gray-500 font-bold mt-1">{order.shippingAddress.phone}</p>
                                <p className="text-[11px] text-gray-500 font-bold leading-relaxed mt-2 uppercase">{order.shippingAddress.address}, {order.shippingAddress.city}</p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div className="flex items-start gap-4">
                            <CreditCard size={18} className="text-gray-300 mt-1" />
                            <div>
                                <h4 className="text-[9px] font-black uppercase text-gray-400 tracking-[0.2em] mb-2">Thông tin thanh toán</h4>
                                <p className="text-xs font-black text-navy uppercase">{order.paymentMethod === 'cod' ? 'Tiền mặt (COD)' : 'Thanh toán Online'}</p>
                                <div className="mt-2"><OrderStatusBadge status={order.status} /></div>
                            </div>
                        </div>
                    </div>
                </div>

                {order.status === 'cancelled' && order.cancellationReason && (
                    <div className="p-6 bg-[#FFF5F5] border border-[#FFE3E3] rounded-sm flex items-center gap-4">
                        <div className="w-6 h-6 rounded-full border border-retroRed flex items-center justify-center text-retroRed flex-shrink-0">
                           <AlertCircle size={14}/>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-retroRed font-black uppercase tracking-[0.2em]">Lý do hủy đơn:</span>
                            <span className="text-[11px] font-black text-navy uppercase italic tracking-widest mt-1">"{order.cancellationReason}"</span>
                        </div>
                    </div>
                )}

                <div className="border-t border-gray-100 pt-8">
                    <h4 className="text-[10px] font-black uppercase text-navy tracking-[0.2em] mb-6">Sản phẩm</h4>
                    <div className="space-y-4">
                        {order.orderItems.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-6 p-4 bg-[#FAFAFA] border border-gray-100">
                                <div className="w-12 h-16 bg-white border border-gray-200 overflow-hidden flex-shrink-0">
                                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1">
                                    <h5 className="text-[11px] font-black text-navy uppercase tracking-tight">{item.name}</h5>
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Size: {item.selectedSize || 'N/A'}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-gray-400">{item.price.toLocaleString()}đ x {item.amount}</p>
                                    <p className="text-sm font-black text-retroRed">{ (item.price * item.amount).toLocaleString() }đ</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="p-8 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em]">Thành tiền</span>
                <span className="text-2xl font-black text-retroRed tracking-tighter">{order.totalPrice.toLocaleString()}đ</span>
            </div>
        </div>
    </div>
);

const CancelOrderModal: React.FC<{ order: Order, onClose: () => void }> = ({ order, onClose }) => {
    const dispatch = useAppDispatch();
    const [loading, setLoading] = useState(false);
    const [selectedReason, setSelectedReason] = useState("");
    const [customReason, setCustomReason] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const reasonText = selectedReason === "Khác" ? customReason : selectedReason;
        
        if (!reasonText.trim()) {
            alert("Vui lòng chọn hoặc nhập lý do hủy.");
            return;
        }

        setLoading(true);
        try {
            const res: any = await dispatch(cancelOrder({ orderId: order._id, reason: reasonText }));
            if (cancelOrder.fulfilled.match(res)) {
                onClose();
            } else {
                alert(res.payload || "Lỗi khi hủy đơn hàng.");
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white p-8 rounded-sm shadow-2xl w-full max-w-md animate-slide-up border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black uppercase tracking-tight text-navy flex items-center gap-2">
                        <AlertTriangle className="text-retroRed" size={20}/> Hủy đơn #{order._id?.slice(-6).toUpperCase()}
                    </h3>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors"><X size={20}/></button>
                </div>
                
                <p className="text-[10px] text-gray-400 mb-6 font-bold uppercase tracking-widest leading-relaxed">
                    Vui lòng chọn lý do hủy đơn:
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-2">
                        {CANCEL_REASONS.map(reason => (
                            <label key={reason} className={`flex items-center gap-3 p-4 rounded border transition-all cursor-pointer ${selectedReason === reason ? 'border-black bg-gray-50' : 'border-gray-100 hover:border-gray-200'}`}>
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedReason === reason ? 'border-black' : 'border-gray-200'}`}>
                                    {selectedReason === reason && <div className="w-2 h-2 rounded-full bg-black"></div>}
                                </div>
                                <input 
                                    type="radio" 
                                    name="cancelReason" 
                                    className="hidden"
                                    value={reason} 
                                    checked={selectedReason === reason} 
                                    onChange={e => setSelectedReason(e.target.value)}
                                />
                                <span className="text-[10px] font-black uppercase tracking-widest text-navy">{reason}</span>
                            </label>
                        ))}
                    </div>

                    {selectedReason === "Khác" && (
                        <textarea 
                            required
                            placeholder="Vui lòng nhập lý do khác..."
                            className="w-full border border-gray-200 p-4 text-[11px] font-bold focus:border-black outline-none min-h-[100px] rounded-sm bg-[#FAFAFA] placeholder:uppercase placeholder:tracking-widest"
                            value={customReason}
                            onChange={e => setCustomReason(e.target.value)}
                        />
                    )}

                    <div className="flex gap-4 pt-4 border-t border-gray-100">
                        <button type="button" onClick={onClose} className="flex-1 border border-gray-200 py-4 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-gray-50 transition-all">Quay lại</button>
                        <button disabled={loading || !selectedReason} className="flex-1 bg-black text-white py-4 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-retroRed transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                            {loading ? <Loader2 className="animate-spin" size={14}/> : 'Xác nhận hủy'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Main Page ---

interface AccountPageProps {
  user: User | null;
  onLogout: () => void;
}

type TabType = 'dashboard' | 'orders' | 'details';
type OrderFilter = 'all' | 'pending' | 'shipping' | 'completed' | 'cancelled';

const AccountPage: React.FC<AccountPageProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const dispatch = useAppDispatch();
  const { orders } = useAppSelector((state) => state.order);

  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    email: '',
    phone: '',
    avatar: '', 
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name,
        displayName: user.name,
        email: user.email,
        phone: user.phone || '',
        avatar: user.avatar || ''
      }));

      const userId = user.id || user._id;
      if (userId) {
        dispatch(fetchUserOrders(userId));
      }
    }
  }, [user, dispatch]);

  const filteredOrders = orders.filter(order => {
      if (orderFilter === 'all') return true;
      return order.status === orderFilter;
  });

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateMessage(null);

    // Kiểm tra mật khẩu mới
    if (formData.newPassword) {
        if (formData.newPassword.length < 6) {
            setUpdateMessage({ type: 'error', text: 'MẬT KHẨU MỚI PHẢI TỪ 6 KÝ TỰ.' });
            return;
        }
        if (formData.newPassword !== formData.confirmPassword) {
            setUpdateMessage({ type: 'error', text: 'MẬT KHẨU MỚI KHÔNG KHỚP.' });
            return;
        }
    }

    setIsUpdating(true);
    try {
        const userId = user?.id || user?._id;
        if (userId) {
            const payload: any = {
                name: formData.displayName || formData.name,
                phone: formData.phone,
                avatar: formData.avatar 
            };
            
            // Nếu có đổi mật khẩu, gửi kèm mật khẩu hiện tại để backend kiểm tra nếu cần
            if (formData.newPassword) {
                payload.password = formData.newPassword;
            }

            const res: any = await dispatch(updateProfile({ id: userId, data: payload }));
            
            if (updateProfile.fulfilled.match(res)) {
                setUpdateMessage({ type: 'success', text: 'CẬP NHẬT THÀNH CÔNG. VUI LÒNG ĐĂNG NHẬP LẠI NẾU CÓ ĐỔI MẬT KHẨU.' });
                // Xóa các trường mật khẩu sau khi lưu
                setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
            } else {
                setUpdateMessage({ type: 'error', text: res.payload || 'LỖI CẬP NHẬT.' });
            }
        }
    } catch (err: any) {
        setUpdateMessage({ type: 'error', text: err.toString() });
    } finally {
        setIsUpdating(false);
    }
  };

  if (!user) return <Navigate to="/login" replace />;

  const renderDashboard = () => (
    <div className="animate-fade-in space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Package, label: 'Tổng đơn hàng', value: orders.length },
          { icon: CreditCard, label: 'Đã chi tiêu', value: `${orders.filter(o => o.status === 'completed').reduce((acc, o) => acc + o.totalPrice, 0).toLocaleString()}đ` },
          { icon: Clock, label: 'Đang chờ xử lý', value: orders.filter(o => o.status === 'pending').length }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-10 border border-gray-100 shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between">
              <stat.icon className="text-gray-200 group-hover:text-black transition-colors mb-6" size={32} />
              <div>
                <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] mb-2">{stat.label}</p>
                <h3 className="text-3xl font-black text-navy tracking-tight">{stat.value}</h3>
              </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-100 shadow-sm p-10">
          <div className="flex justify-between items-center mb-10 pb-4 border-b border-gray-50">
            <h3 className="text-[12px] font-black uppercase tracking-[0.3em]">Hoạt động gần nhất</h3>
            <button onClick={() => setActiveTab('orders')} className="text-[10px] font-black uppercase tracking-widest text-retroRed hover:underline decoration-2 underline-offset-4">Xem tất cả đơn</button>
          </div>
          {orders.length === 0 ? (
            <p className="text-[11px] text-gray-300 font-bold uppercase tracking-widest py-10 text-center">Bạn chưa có đơn hàng nào.</p>
          ) : (
            <div className="space-y-6">
               {orders.slice(0, 3).map(order => (
                  <div key={order._id} className="flex items-center justify-between p-6 bg-[#FAFAFA] border border-gray-100 hover:border-black transition-all">
                      <div className="flex items-center gap-6">
                          <div className="w-12 h-12 bg-white border border-gray-200 flex items-center justify-center font-black text-[10px] tracking-tighter">#{order._id?.slice(-4).toUpperCase()}</div>
                          <div>
                            <p className="text-[10px] font-black text-navy uppercase tracking-widest mb-1">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                            <p className="text-xs font-black text-retroRed uppercase tracking-tight">{order.totalPrice.toLocaleString()}đ</p>
                          </div>
                      </div>
                      <OrderStatusBadge status={order.status} />
                  </div>
               ))}
            </div>
          )}
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="animate-fade-in space-y-10">
       <div className="border-b border-gray-100 mb-10">
          <h2 className="text-[14px] font-black uppercase tracking-[0.3em] mb-8">Lịch sử mua hàng</h2>
          
          <div className="flex gap-8 overflow-x-auto scrollbar-hide pb-0.5">
              {[
                  { key: 'all', label: 'Tất cả' },
                  { key: 'pending', label: 'Chờ xác nhận' },
                  { key: 'shipping', label: 'Đang giao' },
                  { key: 'completed', label: 'Đã hoàn thành' },
                  { key: 'cancelled', label: 'Đã hủy' }
              ].map(filter => (
                  <button 
                    key={filter.key}
                    onClick={() => setOrderFilter(filter.key as OrderFilter)}
                    className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${
                        orderFilter === filter.key ? 'text-retroRed' : 'text-gray-400 hover:text-navy'
                    }`}
                  >
                      {filter.label}
                      {orderFilter === filter.key && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-retroRed animate-fade-in" />}
                  </button>
              ))}
          </div>
       </div>
       
       {filteredOrders.length === 0 ? (
         <div className="text-center py-32 bg-white border border-gray-100">
            <Package size={64} className="text-gray-100 mx-auto mb-6" />
            <p className="text-[11px] font-black uppercase text-gray-300 tracking-[0.3em]">Không tìm thấy đơn hàng nào</p>
         </div>
       ) : (
         <div className="space-y-8">
            {filteredOrders.map(order => (
              <div key={order._id} className="bg-white border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-8 md:p-10 bg-white flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-gray-50">
                      <div className="flex items-center gap-8">
                        <div className="w-16 h-20 bg-offwhite border border-gray-100 flex items-center justify-center text-[9px] font-black text-gray-400 uppercase leading-none text-center px-2">
                          ORD<br/>{order._id?.slice(-4).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                             <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                             <OrderStatusBadge status={order.status} />
                          </div>
                          <h4 className="text-lg font-black text-navy uppercase tracking-tighter">{order.totalPrice.toLocaleString()}đ • {order.orderItems.length} Sản phẩm</h4>
                          <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">{order.paymentMethod === 'cod' ? 'Thanh toán COD' : 'Thanh toán Online'}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-4">
                        {order.status === 'pending' && (
                          <button onClick={() => setCancellingOrder(order)} className="px-6 py-3.5 bg-white border border-red-100 text-[10px] font-black uppercase tracking-widest text-retroRed hover:bg-retroRed hover:text-white transition-all flex items-center gap-2">
                              <X size={12}/> Hủy đơn
                          </button>
                        )}
                        <button 
                          onClick={() => setViewingOrder(order)}
                          className="px-8 py-3.5 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-retroRed transition-all shadow-lg shadow-gray-100 flex items-center gap-2"
                        >
                            <Eye size={14}/> Theo dõi đơn
                        </button>
                      </div>
                  </div>
                  
                  {/* Order Items Preview */}
                  <div className="px-10 py-6 flex gap-6 overflow-x-auto scrollbar-hide">
                    {order.orderItems.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-4 flex-shrink-0 bg-gray-50 p-2 border border-gray-100">
                        <img src={item.image} alt="" className="w-10 h-12 object-cover" />
                        <span className="text-[9px] font-black uppercase text-navy line-clamp-1 max-w-[120px]">{item.name}</span>
                      </div>
                    ))}
                  </div>
                  
                  {order.status === 'cancelled' && order.cancellationReason && (
                    <div className="mx-10 mb-8 p-5 bg-[#FFF5F5] border border-[#FFE3E3] rounded-sm flex items-center gap-4">
                        <div className="w-5 h-5 rounded-full border border-retroRed flex items-center justify-center text-retroRed flex-shrink-0">
                           <AlertCircle size={12}/>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] text-retroRed font-black uppercase tracking-[0.2em]">Lý do hủy đơn:</span>
                            <span className="text-navy italic font-black tracking-widest uppercase text-[10px]">"{order.cancellationReason}"</span>
                        </div>
                    </div>
                  )}
              </div>
            ))}
         </div>
       )}
    </div>
  );

  const renderDetails = () => (
    <div className="animate-fade-in max-w-3xl mx-auto">
       <h2 className="text-[14px] font-black uppercase tracking-[0.3em] mb-12 border-b border-gray-100 pb-6">Thiết lập tài khoản</h2>
       
       <form onSubmit={handleUpdateProfile} className="space-y-12">
          <div className="flex flex-col items-center mb-12 group relative">
             <div className="w-36 h-36 rounded-full border-2 border-black p-1 flex items-center justify-center relative overflow-hidden bg-white shadow-2xl">
                <img src={formData.avatar || `https://ui-avatars.com/api/?name=${formData.name}`} className="w-full h-full object-cover rounded-full" alt="" />
                <button 
                  type="button" 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-all gap-2"
                >
                  <Camera size={24} />
                  <span className="text-[8px] font-black uppercase tracking-widest">Thay ảnh</span>
                </button>
             </div>
             <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
               const file = e.target.files?.[0];
               if (file) {
                 const reader = new FileReader();
                 reader.onload = () => setFormData({...formData, avatar: reader.result as string});
                 reader.readAsDataURL(file);
               }
             }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3 block">Họ và tên hiển thị</label>
                <input type="text" className="w-full bg-[#FAFAFA] border-b-2 border-gray-100 px-0 py-4 text-[12px] font-black uppercase tracking-widest focus:border-black outline-none transition-all placeholder:text-gray-300" placeholder="HỌ TÊN CỦA BẠN" value={formData.displayName} onChange={e => setFormData({...formData, displayName: e.target.value})}/>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3 block">Số điện thoại liên hệ</label>
                <input type="tel" className="w-full bg-[#FAFAFA] border-b-2 border-gray-100 px-0 py-4 text-[12px] font-black tracking-widest focus:border-black outline-none transition-all placeholder:text-gray-300" placeholder="090 XXX XXXX" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}/>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3 block">Địa chỉ Email (Cố định)</label>
                <input type="email" disabled className="w-full bg-white border-b-2 border-gray-50 px-0 py-4 text-[12px] font-black text-gray-300 outline-none" value={formData.email}/>
              </div>
          </div>

          <div className="pt-12 border-t border-gray-100 space-y-8">
             <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-navy">Bảo mật & Mật khẩu</h3>
             <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Để mật khẩu trống nếu không muốn thay đổi.</p>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <input type="password" placeholder="MẬT KHẨU MỚI" className="w-full bg-[#FAFAFA] border-b-2 border-gray-100 px-0 py-4 text-[11px] font-black uppercase tracking-widest focus:border-black outline-none transition-all placeholder:text-gray-200" value={formData.newPassword} onChange={e => setFormData({...formData, newPassword: e.target.value})}/>
                <input type="password" placeholder="XÁC NHẬN MẬT KHẨU" className="w-full bg-[#FAFAFA] border-b-2 border-gray-100 px-0 py-4 text-[11px] font-black uppercase tracking-widest focus:border-black outline-none transition-all placeholder:text-gray-200" value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})}/>
             </div>
          </div>

          {updateMessage && (
            <div className={`p-5 text-[10px] font-black uppercase tracking-widest border ${updateMessage.type === 'success' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                {updateMessage.text}
            </div>
          )}

          <button disabled={isUpdating} className="w-full bg-black text-white py-6 text-[11px] font-black uppercase tracking-[0.4em] hover:bg-retroRed transition-all flex items-center justify-center gap-4 shadow-2xl shadow-gray-100 active:scale-[0.98] disabled:opacity-50">
              {isUpdating ? <Loader2 className="animate-spin" size={16}/> : <Save size={16}/>} Lưu thay đổi hồ sơ
          </button>
       </form>
    </div>
  );

  return (
    <div className="bg-white min-h-screen pt-32 pb-24 font-sans text-[#1A1A1A]">
      <div className="container mx-auto px-6 lg:px-12 max-w-7xl">
        <div className="flex flex-col lg:flex-row gap-20">
          
          {/* Sidebar Navigation */}
          <aside className="lg:w-1/4 animate-fade-in">
             <div className="flex items-center gap-6 mb-12 pb-12 border-b border-gray-100">
                <div className="w-20 h-20 rounded-full border-2 border-black p-0.5 bg-white shadow-xl">
                    <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}`} className="w-full h-full object-cover rounded-full" alt="" />
                </div>
                <div>
                   <h2 className="text-2xl font-black uppercase tracking-tighter leading-none mb-2">{user.name}</h2>
                   <p className="text-[9px] font-black uppercase text-gray-400 tracking-[0.2em]">Thành viên <span className="text-retroRed">Premium</span></p>
                </div>
             </div>

             <nav className="flex flex-col space-y-2">
                {[
                  { id: 'dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard },
                  { id: 'orders', label: 'Đơn hàng của tôi', icon: Package },
                  { id: 'details', label: 'Thiết lập tài khoản', icon: UserIcon },
                ].map(tab => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`flex items-center justify-between px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all border ${
                      activeTab === tab.id ? 'bg-black text-white border-black' : 'text-gray-400 hover:text-black hover:bg-gray-50 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <tab.icon size={16} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                      {tab.label}
                    </div>
                    <ChevronRight size={14} className={`transition-transform duration-300 ${activeTab === tab.id ? 'translate-x-1 opacity-100' : 'opacity-0'}`} />
                  </button>
                ))}
                
                {user.isAdmin && (
                  <Link to="/admin" className="flex items-center gap-4 px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-retroRed hover:bg-red-50 transition-all border border-transparent">
                     <Shield size={16} /> Trang quản trị
                  </Link>
                )}

                <button 
                  onClick={onLogout}
                  className="flex items-center gap-4 px-8 py-10 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-retroRed transition-all"
                >
                   <LogOut size={16} /> Đăng xuất
                </button>
             </nav>
          </aside>

          {/* Main Display Area */}
          <main className="lg:w-3/4">
             {activeTab === 'dashboard' && renderDashboard()}
             {activeTab === 'orders' && renderOrders()}
             {activeTab === 'details' && renderDetails()}
          </main>
        </div>
      </div>

      {/* Modals */}
      {viewingOrder && <OrderDetailModal order={viewingOrder} onClose={() => setViewingOrder(null)} />}
      {cancellingOrder && <CancelOrderModal order={cancellingOrder} onClose={() => setCancellingOrder(null)} />}
    </div>
  );
};

export default AccountPage;
