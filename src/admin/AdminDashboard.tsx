import React, { useState, useEffect, useMemo } from 'react';
import { User, Product, Order } from '../AuthPage/types';
import {
    BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import {
    LayoutDashboard, ShoppingBag, Users, LogOut,
    Plus, Search, Menu, X, Edit, Trash2, Save, Shield, Loader2, Bell, AlertCircle,
    ClipboardList, CheckCircle2, Eye, MapPin, Package, CreditCard, Clock, RefreshCw,
    Warehouse, AlertTriangle
} from 'lucide-react';
import { Navigate, Link } from 'react-router-dom';
import { mockApi } from '../utils/mockApi';
import { CATEGORY_STRUCTURE } from '../constants';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchAllOrders, updateOrderStatus, deleteOrder } from '../redux/slices/oderSlice';

interface AdminDashboardProps {
    user: User | null;
}

const CATEGORIES = ['All', ...Object.keys(CATEGORY_STRUCTURE)];
const COMMON_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '28', '29', '30', '31', '32', 'Free Size'];

const Star = ({ filled, onClick, onHover, onLeave }: { filled: boolean, onClick?: () => void, onHover?: () => void, onLeave?: () => void }) => (
    <svg
        onClick={onClick}
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
        className={`w-4 h-4 cursor-pointer transition-colors ${filled ? 'text-yellow-400' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.366 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.366-2.446a1 1 0 00-1.175 0l-3.366 2.446c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.05 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L9.049 2.927z" />
    </svg>
);

const StarRating = ({ rating = 0, onRatingChange }: { rating?: number, onRatingChange?: (newRating: number) => void }) => {
    const [hoverRating, setHoverRating] = useState(0);

    const handleSetRating = (index: number) => {
        if (onRatingChange) {
            onRatingChange(index);
        }
    };

    const handleHover = (index: number) => {
        if (onRatingChange) {
            setHoverRating(index);
        }
    };

    return (
        <div className="flex items-center" onMouseLeave={() => setHoverRating(0)}>
            {[1, 2, 3, 4, 5].map((index) => (
                <Star
                    key={index}
                    filled={(hoverRating || rating) >= index}
                    onClick={onRatingChange ? () => handleSetRating(index) : undefined}
                    onHover={onRatingChange ? () => handleHover(index) : undefined}
                />
            ))}
        </div>
    );
};

const StockCell: React.FC<{ stock: number }> = ({ stock }) => {
    const stockCount = stock || 0;
    const isOutOfStock = stockCount === 0;
    const isLowStock = stockCount > 0 && stockCount <= 5;
    const isInStock = stockCount > 5;

    if (isOutOfStock) {
        return (
            <div className="flex items-center gap-2">
                <Warehouse size={16} className="text-red-500" />
                <span className="font-bold text-red-600">0</span>
                <span className="px-2 py-0.5 bg-red-50 text-red-700 text-[10px] font-bold uppercase rounded border border-red-200">
                    Hết hàng
                </span>
            </div>
        );
    }

    if (isLowStock) {
        return (
            <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-orange-500" />
                <span className="font-bold text-orange-600">{stockCount}</span>
                <span className="px-2 py-0.5 bg-orange-50 text-orange-700 text-[10px] font-bold uppercase rounded border border-orange-200">
                    Sắp hết
                </span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-500" />
            <span className="font-bold text-green-600">{stockCount}</span>
            <span className="px-2 py-0.5 bg-green-50 text-green-700 text-[10px] font-bold uppercase rounded border border-green-200">
                Đủ hàng
            </span>
        </div>
    );
};

const OrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const statusMap: { [key: string]: { text: string; className: string } } = {
        pending: { text: 'Chờ xử lý', className: 'bg-blue-100 text-blue-800' },
        shipping: { text: 'Đang giao', className: 'bg-yellow-100 text-yellow-800' },
        completed: { text: 'Hoàn thành', className: 'bg-green-100 text-green-800' },
        cancelled: { text: 'Đã hủy', className: 'bg-red-100 text-red-800' },
        failed: { text: 'Thất bại', className: 'bg-red-100 text-red-800' },
    };
    const { text, className } = statusMap[status] || { text: status, className: 'bg-gray-100 text-gray-800' };
    return <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${className}`}>{text}</span>;
};

const OrderDetailModal: React.FC<{ order: Order; onClose: () => void }> = ({ order, onClose }) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="text-lg font-bold text-navy flex items-center gap-2 uppercase tracking-tight">
                    <Package size={20} className="text-retroRed" /> Chi tiết đơn hàng #{order._id.slice(-6).toUpperCase()}
                </h3>
                <button onClick={onClose} className="text-gray-400 hover:text-black transition-colors bg-white p-1 rounded-full border border-gray-200"><X size={20} /></button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <MapPin size={18} className="text-gray-400 mt-1" />
                            <div>
                                <h4 className="text-[10px] font-bold uppercase text-gray-400 tracking-widest mb-1">Người nhận</h4>
                                <p className="text-sm font-bold text-navy">{order.shippingAddress.fullName}</p>
                                <p className="text-xs text-gray-600">{order.shippingAddress.phone}</p>
                                <p className="text-xs text-gray-600 leading-relaxed mt-1">{order.shippingAddress.address}, {order.shippingAddress.city}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <CreditCard size={18} className="text-gray-400 mt-1" />
                            <div>
                                <h4 className="text-[10px] font-bold uppercase text-gray-400 tracking-widest mb-1">Thanh toán</h4>
                                <p className="text-sm font-bold text-navy uppercase">{order.paymentMethod}</p>
                                <p className={`text-xs font-bold ${order.isPaid ? 'text-green-600' : 'text-orange-500'}`}>
                                    {order.isPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <Clock size={18} className="text-gray-400 mt-1" />
                            <div>
                                <h4 className="text-[10px] font-bold uppercase text-gray-400 tracking-widest mb-1">Thời gian đặt</h4>
                                <p className="text-sm font-bold text-navy">{new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <AlertCircle size={18} className="text-gray-400 mt-1" />
                            <div>
                                <h4 className="text-[10px] font-bold uppercase text-gray-400 tracking-widest mb-1">Trạng thái</h4>
                                <div className="mt-1"><OrderStatusBadge status={order.status} /></div>
                                {order.cancellationReason && (
                                    <p className="text-xs text-red-500 mt-2 italic font-medium">Lý do hủy: {order.cancellationReason}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-6">
                    <h4 className="text-xs font-bold uppercase text-navy tracking-widest mb-4">Danh sách sản phẩm</h4>
                    <div className="space-y-3">
                        {order.orderItems.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="w-12 h-14 bg-white rounded border border-gray-200 overflow-hidden flex-shrink-0">
                                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1">
                                    <h5 className="text-sm font-bold text-navy leading-tight">{item.name}</h5>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-1">Size: {item.selectedSize || 'N/A'}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-bold text-navy">{item.price.toLocaleString()}đ x {item.amount}</p>
                                    <p className="text-sm font-black text-retroRed">{(item.price * item.amount).toLocaleString()}đ</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <span className="text-xs font-bold uppercase text-gray-500 tracking-widest">Tổng cộng thanh toán</span>
                <span className="text-2xl font-black text-retroRed">{order.totalPrice.toLocaleString()}đ</span>
            </div>
        </div>
    </div>
);

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
    const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'customers' | 'inventory'>('dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const dispatch = useAppDispatch();
    const { orders } = useAppSelector(state => state.order);

    const [products, setProducts] = useState<Product[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [inventorySearchTerm, setInventorySearchTerm] = useState('');
    const [inventoryFilterCategory, setInventoryFilterCategory] = useState('All');
    const [editingStockId, setEditingStockId] = useState<string | number | null>(null);
    const [editingStockValue, setEditingStockValue] = useState<number>(0);

    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
    const [additionalImagesInput, setAdditionalImagesInput] = useState('');

    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
    const [viewingOrder, setViewingOrder] = useState<Order | null>(null);

    const fetchProducts = async () => {
        try {
            const data = await mockApi.getAllProducts();
            setProducts(data);
        } catch (e) {
            console.error("Err fetching products", e);
        }
    };

    const fetchUsers = async () => {
        try {
            const data = await mockApi.getAllUsers();
            setUsers(data);
        } catch (e) {
            console.error("Err fetching users", e);
        }
    };

    const initData = async () => {
        setIsLoading(true);
        await Promise.allSettled([
            fetchProducts(),
            fetchUsers(),
            (dispatch as any)(fetchAllOrders())
        ]);
        setIsLoading(false);
    };

    useEffect(() => {
        if (user?.isAdmin) {
            initData();
        }
    }, [user, dispatch]);

    const filteredProducts = useMemo(() => {
        let result = products;
        if (filterCategory !== 'All') {
            result = result.filter(p => p.category === filterCategory);
        }
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(lowerTerm) ||
                (p.type && p.type.toLowerCase().includes(lowerTerm))
            );
        }
        return result;
    }, [products, searchTerm, filterCategory]);

    const filteredInventoryProducts = useMemo(() => {
        let result = products;
        if (inventoryFilterCategory !== 'All') {
            result = result.filter(p => p.category === inventoryFilterCategory);
        }
        if (inventorySearchTerm) {
            const lowerTerm = inventorySearchTerm.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(lowerTerm) ||
                (p.type && p.type.toLowerCase().includes(lowerTerm))
            );
        }
        return result;
    }, [products, inventorySearchTerm, inventoryFilterCategory]);

    const chartData = useMemo(() => {
        const data = [];
        const today = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthName = d.toLocaleString('en-US', { month: 'short' });
            const monthIdx = d.getMonth();
            const year = d.getFullYear();

            const revenue = orders
                .filter(o => {
                    const orderDate = new Date(o.createdAt);
                    return orderDate.getMonth() === monthIdx &&
                        orderDate.getFullYear() === year &&
                        o.status !== 'cancelled' && o.status !== 'failed';
                })
                .reduce((acc, curr) => acc + curr.totalPrice, 0);

            data.push({ name: monthName, revenue });
        }
        return data;
    }, [orders]);

    const handleDeleteUser = async (id: string) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa người dùng này?")) {
            try {
                const success = await mockApi.deleteUser(id);
                if (success) {
                    setUsers(prev => prev.filter(u => u.id !== id));
                    alert("Đã xóa người dùng.");
                }
            } catch (e: any) {
                alert(`Xóa thất bại: ${e.message || 'Lỗi API'}`);
            }
        }
    };

    const handleUserSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser || !editingUser.id) return;
        try {
            const payload = {
                name: editingUser.name,
                phone: editingUser.phone,
                avatar: editingUser.avatar,
                isAdmin: editingUser.isAdmin
            };
            const updated = await mockApi.updateUser(editingUser.id, payload);
            setUsers(prev => prev.map(u => (u.id === updated.id ? { ...u, ...updated } : u)));
            alert("Cập nhật người dùng thành công!");
            setIsUserModalOpen(false);
            setEditingUser(null);
        } catch (error: any) {
            alert(`Lỗi: ${error}`);
        }
    };

    const handleProductSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingProduct) return;
        const extraImages = additionalImagesInput.split('\n').map(url => url.trim()).filter(url => url !== '');
        const finalImages = [editingProduct.image, ...extraImages].filter(Boolean);
        const payload = {
            name: editingProduct.name,
            image: editingProduct.image,
            images: finalImages,
            category: editingProduct.category,
            type: editingProduct.type || editingProduct.category,
            price: Number(editingProduct.price),
            countInStock: Number(editingProduct.stock || editingProduct.countInStock),
            description: editingProduct.description || '',
            discount: Number(editingProduct.discount) || 0,
            rating: Number(editingProduct.rating) || 0,
            isNew: editingProduct.isNew || false,
            sizes: editingProduct.sizes || []
        };
        try {
            let success = false;
            if (editingProduct._id || editingProduct.id) {
                success = await mockApi.updateProduct((editingProduct._id || editingProduct.id) as string, payload);
            } else {
                success = await mockApi.createProduct(payload);
            }
            if (success) {
                alert("Lưu sản phẩm thành công!");
                setIsProductModalOpen(false);
                setEditingProduct(null);
                fetchProducts();
            }
        } catch (error: any) {
            alert(`Lỗi: ${error.message || 'Không thể lưu sản phẩm.'}`);
        }
    };

    const handleDeleteProduct = async (id: string | number) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
            try {
                const success = await mockApi.deleteProduct(id);
                if (success) {
                    setProducts(prev => prev.filter(p => p.id !== id && p._id !== id));
                    alert("Đã xóa sản phẩm.");
                }
            } catch (e: any) {
                alert(`Xóa thất bại: ${e.message}`);
            }
        }
    };

    const handleUpdateStock = async (productId: string | number, newStock: number) => {
        if (newStock < 0) {
            alert("Số lượng tồn kho không thể âm!");
            return;
        }

        try {
            const product = products.find(p => (p.id === productId || p._id === productId));
            if (!product) {
                alert("Không tìm thấy sản phẩm!");
                return;
            }

            const payload = {
                name: product.name,
                image: product.image,
                images: product.images || [],
                category: product.category,
                type: product.type || product.category,
                price: product.price,
                countInStock: newStock,
                description: product.description || '',
                discount: product.discount || 0,
                rating: product.rating || 0,
                isNew: product.isNew || false,
                sizes: product.sizes || []
            };

            const success = await mockApi.updateProduct(productId as string, payload);
            if (success) {
                setProducts(prev => prev.map(p =>
                    (p.id === productId || p._id === productId)
                        ? { ...p, countInStock: newStock, stock: newStock }
                        : p
                ));
                setEditingStockId(null);
                alert("Cập nhật số lượng tồn kho thành công!");
            }
        } catch (error: any) {
            alert(`Lỗi: ${error.message || 'Không thể cập nhật số lượng tồn kho.'}`);
        }
    };

    const startEditStock = (product: Product) => {
        setEditingStockId(product.id || product._id || null);
        setEditingStockValue(product.countInStock || product.stock || 0);
    };

    const cancelEditStock = () => {
        setEditingStockId(null);
        setEditingStockValue(0);
    };

    const saveEditStock = (productId: string | number) => {
        handleUpdateStock(productId, editingStockValue);
    };

    const handleOrderStatusChange = async (orderId: string, newStatus: string) => {
        let reason = "";
        if (newStatus === 'cancelled') {
            reason = window.prompt("Vui lòng nhập lý do hủy đơn hàng (Bắt buộc):") || "";
            if (!reason.trim()) {
                alert("Bạn phải nhập lý do hủy đơn hàng.");
                return;
            }
        }

        if (window.confirm(`Xác nhận đổi trạng thái đơn hàng #${orderId.slice(-6).toUpperCase()} thành "${newStatus}"?`)) {
            const result: any = await (dispatch as any)(updateOrderStatus({ orderId, status: newStatus, reason }));
            if (updateOrderStatus.fulfilled.match(result)) {
                if (newStatus === 'cancelled') {
                    await fetchProducts();
                    alert("Đã hủy đơn hàng và hoàn lại số lượng sản phẩm vào kho thành công.");
                } else {
                    alert("Cập nhật trạng thái đơn hàng thành công.");
                }
            } else {
                alert(result.payload || "Cập nhật thất bại.");
            }
        }
    };

    const handleDeleteOrder = async (orderId: string) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa vĩnh viễn đơn hàng này? Thao tác này không thể hoàn tác.")) return;

        const result: any = await (dispatch as any)(deleteOrder(orderId));

        if (deleteOrder.fulfilled.match(result)) {
            alert("Đã xóa đơn hàng thành công.");
        } else {
            alert(result.payload || "Chỉ có thể xóa đơn hàng đã hủy.");
        }
    };

    const toggleSize = (size: string) => {
        if (!editingProduct) return;
        const currentSizes = editingProduct.sizes || [];
        const newSizes = currentSizes.includes(size) ? currentSizes.filter(s => s !== size) : [...currentSizes, size];
        setEditingProduct({ ...editingProduct, sizes: newSizes });
    };

    const openEditProduct = (product: Product) => {
        setEditingProduct({ ...product });
        const extra = product.images ? product.images.filter(img => img !== product.image) : [];
        setAdditionalImagesInput(extra.join('\n'));
        setIsProductModalOpen(true);
    };

    const openCreateProduct = () => {
        setEditingProduct({ name: '', category: 'Áo', price: 0, stock: 0, image: '', description: '', isNew: true, sizes: [] });
        setAdditionalImagesInput('');
        setIsProductModalOpen(true);
    };

    const openEditUser = (u: User) => {
        setEditingUser({ ...u });
        setIsUserModalOpen(true);
    };

    if (!user || !user.isAdmin) return <Navigate to="/login" replace />;
    if (isLoading) return <div className="h-screen flex items-center justify-center bg-gray-50"><Loader2 className="animate-spin text-retroRed" size={48} /></div>;

    const renderDashboardOverview = () => {
        const revenue = orders
            .filter(o => o.status !== 'cancelled' && o.status !== 'failed')
            .reduce((acc, o) => acc + o.totalPrice, 0);

        return (
            <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <p className="text-xs font-bold text-gray-400 uppercase">Tổng User</p>
                        <h3 className="text-2xl font-bold text-navy">{users.length}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <p className="text-xs font-bold text-gray-400 uppercase">Tổng Sản phẩm</p>
                        <h3 className="text-2xl font-bold text-navy">{products.length}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <p className="text-xs font-bold text-gray-400 uppercase">Đơn hàng</p>
                        <h3 className="text-2xl font-bold text-navy">{orders.length}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <p className="text-xs font-bold text-gray-400 uppercase">Doanh thu</p>
                        <h3 className="text-2xl font-bold text-navy">{revenue.toLocaleString()}đ</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96">
                    <h3 className="text-lg font-bold text-navy mb-4">Biểu đồ doanh thu</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val / 1000000}M`} />
                            <Tooltip cursor={{ fill: '#f3f4f6' }} formatter={(value: number) => value.toLocaleString() + 'đ'} />
                            <Bar dataKey="revenue" fill="#1A1A1A" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        );
    };

    const renderInventory = () => {
        const lowStockProducts = filteredInventoryProducts.filter(p => {
            const stock = p.countInStock || p.stock || 0;
            return stock <= 5;
        });
        const outOfStockProducts = filteredInventoryProducts.filter(p => {
            const stock = p.countInStock || p.stock || 0;
            return stock === 0;
        });

        return (
            <div className="space-y-6 animate-fade-in">
                {/* Thống kê nhanh */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase mb-1">Tổng sản phẩm</p>
                                <h3 className="text-2xl font-bold text-navy">{filteredInventoryProducts.length}</h3>
                            </div>
                            <Package className="text-gray-400" size={32} />
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-orange-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-orange-600 uppercase mb-1">Sắp hết hàng</p>
                                <h3 className="text-2xl font-bold text-orange-600">{lowStockProducts.length}</h3>
                            </div>
                            <AlertTriangle className="text-orange-500" size={32} />
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-red-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-red-600 uppercase mb-1">Hết hàng</p>
                                <h3 className="text-2xl font-bold text-red-600">{outOfStockProducts.length}</h3>
                            </div>
                            <Warehouse className="text-red-500" size={32} />
                        </div>
                    </div>
                </div>

                {/* Bảng quản lý kho */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in flex flex-col h-full">
                    <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 flex-shrink-0">
                        <h3 className="text-lg font-bold text-navy flex items-center gap-2">
                            <Warehouse size={20} className="text-retroRed" />
                            Quản lý Kho hàng ({filteredInventoryProducts.length})
                        </h3>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <div className="relative flex-1 md:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm sản phẩm..."
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-black transition-colors"
                                    value={inventorySearchTerm}
                                    onChange={e => setInventorySearchTerm(e.target.value)}
                                />
                            </div>
                            <select
                                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black bg-white"
                                value={inventoryFilterCategory}
                                onChange={e => setInventoryFilterCategory(e.target.value)}
                            >
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <button onClick={fetchProducts} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-gray-200 transition-colors whitespace-nowrap">
                                <RefreshCw size={16} /> Làm mới
                            </button>
                        </div>
                    </div>
                    <div className="overflow-auto flex-1">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-4">Hình ảnh</th>
                                    <th className="px-6 py-4">Tên sản phẩm</th>
                                    <th className="px-6 py-4">Danh mục</th>
                                    <th className="px-6 py-4">Giá</th>
                                    <th className="px-6 py-4">Tồn kho</th>
                                    <th className="px-6 py-4">Trạng thái</th>
                                    <th className="px-6 py-4 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {filteredInventoryProducts.map((product) => {
                                    const productId = product.id || product._id;
                                    const currentStock = product.countInStock || product.stock || 0;
                                    const isEditing = editingStockId === productId;

                                    return (
                                        <tr key={productId} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <img src={product.image} className="w-12 h-16 object-cover rounded border border-gray-100" alt="" />
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-navy">{product.name}</p>
                                                {product.type && (
                                                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">{product.type}</p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-xs font-bold text-gray-600 uppercase">{product.category}</span>
                                            </td>
                                            <td className="px-6 py-4 font-bold">{product.price.toLocaleString()}đ</td>
                                            <td className="px-6 py-4">
                                                {isEditing ? (
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            value={editingStockValue}
                                                            onChange={(e) => setEditingStockValue(Number(e.target.value))}
                                                            className="w-24 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:border-black focus:outline-none font-bold"
                                                            autoFocus
                                                        />
                                                        <button
                                                            onClick={() => saveEditStock(productId as string | number)}
                                                            className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                                                            title="Lưu"
                                                        >
                                                            <Save size={16} />
                                                        </button>
                                                        <button
                                                            onClick={cancelEditStock}
                                                            className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                                                            title="Hủy"
                                                        >
                                                            <X size={16} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="font-bold text-navy text-lg">{currentStock}</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <StockCell stock={currentStock} />
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                {!isEditing ? (
                                                    <button
                                                        onClick={() => startEditStock(product)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded mr-2 transition-colors"
                                                        title="Chỉnh sửa số lượng"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                ) : null}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    const renderProducts = () => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in flex flex-col h-full">
            <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 flex-shrink-0">
                <h3 className="text-lg font-bold text-navy">Sản phẩm ({filteredProducts.length})</h3>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-black transition-colors"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black bg-white"
                        value={filterCategory}
                        onChange={e => setFilterCategory(e.target.value)}
                    >
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button onClick={openCreateProduct} className="bg-black text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-retroRed transition-colors whitespace-nowrap shadow-sm">
                        <Plus size={18} /> Thêm
                    </button>
                </div>
            </div>
            <div className="overflow-auto flex-1">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 sticky top-0 z-10">
                        <tr>
                            <th className="px-6 py-4">Hình ảnh</th>
                            <th className="px-6 py-4">Tên</th>
                            <th className="px-6 py-4">Giá</th>
                            <th className="px-6 py-4">Kho</th>
                            <th className="px-6 py-4">Đánh giá</th>
                            <th className="px-6 py-4 text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {filteredProducts.map((product) => (
                            <tr key={product.id || product._id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4">
                                    <img src={product.image} className="w-10 h-12 object-cover rounded border border-gray-100" alt="" />
                                </td>
                                <td className="px-6 py-4">
                                    <p className="font-bold text-navy">{product.name}</p>
                                    <p className="text-[10px] text-gray-400 uppercase tracking-widest">{product.category}</p>
                                </td>
                                <td className="px-6 py-4 font-bold">{product.price.toLocaleString()}đ</td>
                                <td className="px-6 py-4">
                                    <StockCell stock={product.countInStock || product.stock || 0} />
                                </td>
                                <td className="px-6 py-4">
                                    <StarRating rating={product.rating} />
                                </td>
                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                    <button onClick={() => openEditProduct(product)} className="p-2 text-blue-600 hover:bg-blue-50 rounded mr-2 transition-colors"><Edit size={16} /></button>
                                    <button onClick={() => handleDeleteProduct(product.id || (product._id as string))} className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={16} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderCustomers = () => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in flex flex-col h-full">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-navy">Khách hàng ({users.length})</h3>
                <button onClick={fetchUsers} className="text-xs font-bold uppercase text-retroRed hover:underline">Làm mới</button>
            </div>
            <div className="overflow-auto flex-1">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 sticky top-0 z-10">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">Vai trò</th>
                            <th className="px-6 py-4 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {users.map((u) => (
                            <tr key={u.id || u.email} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 flex items-center gap-3">
                                    <img src={u.avatar} className="w-8 h-8 rounded-full object-cover" alt="" onError={(e) => e.currentTarget.src = `https://ui-avatars.com/api/?name=${u.name}`} />
                                    <span className="font-bold">{u.name}</span>
                                </td>
                                <td className="px-6 py-4 text-gray-600">{u.email}</td>
                                <td className="px-6 py-4">
                                    {u.isAdmin ? <span className="text-red-700 font-bold text-[10px] uppercase bg-red-50 border border-red-100 px-2 py-1 rounded">Admin</span> : <span className="text-gray-600 text-[10px] uppercase bg-gray-100 border border-gray-200 px-2 py-1 rounded">User</span>}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => openEditUser(u)} className="p-2 text-blue-600 hover:bg-blue-50 rounded mr-2"><Edit size={16} /></button>
                                    {!u.isAdmin && <button onClick={() => handleDeleteUser(u.id!)} className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={16} /></button>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderOrders = () => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in flex flex-col h-full">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-navy uppercase tracking-tight">Quản lý Đơn hàng ({orders.length})</h3>
                <button onClick={() => (dispatch as any)(fetchAllOrders())} className="text-xs font-bold uppercase text-retroRed hover:underline">Làm mới</button>
            </div>

            <div className="overflow-auto flex-1">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-xs tracking-wider sticky top-0 z-10">
                        <tr>
                            <th className="px-6 py-4">Mã Đơn</th>
                            <th className="px-6 py-4">Khách hàng</th>
                            <th className="px-6 py-4">Tổng tiền</th>
                            <th className="px-6 py-4">Trạng thái</th>
                            <th className="px-6 py-4 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {orders.map(order => (
                            <tr key={order._id} className="hover:bg-gray-50 transition-colors group">
                                <td className="px-6 py-4 font-black cursor-pointer text-retroRed hover:underline" onClick={() => setViewingOrder(order)}>#{order._id.slice(-6).toUpperCase()}</td>
                                <td className="px-6 py-4 font-bold text-navy">{order.shippingAddress.fullName}</td>
                                <td className="px-6 py-4 font-bold text-retroRed">{order.totalPrice.toLocaleString()}đ</td>
                                <td className="px-6 py-4"><OrderStatusBadge status={order.status} /></td>
                                <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                    <button onClick={() => setViewingOrder(order)} className="p-2 text-gray-400 hover:text-navy hover:bg-white rounded-full transition-all border border-transparent hover:border-gray-200" title="Xem chi tiết"><Eye size={16} /></button>
                                    <select
                                        disabled={order.status === 'cancelled'}
                                        value={order.status}
                                        onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                                        className={`text-xs border border-gray-200 rounded px-3 py-1.5 focus:outline-none bg-white transition-all shadow-sm ${order.status === 'cancelled' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-black'}`}
                                    >
                                        <option value="pending">Chờ xử lý</option>
                                        <option value="shipping">Đang giao</option>
                                        <option value="completed">Hoàn thành</option>
                                        <option value="cancelled">Hủy đơn</option>
                                    </select>
                                    {order.status === 'cancelled' && (
                                        <button
                                            onClick={() => handleDeleteOrder(order._id)}
                                            className="p-2 text-retroRed hover:bg-red-50 rounded-full transition-all border border-transparent hover:border-red-200"
                                            title="Xóa vĩnh viễn đơn hàng này"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-[#F3F4F6] font-sans text-[#1A1A1A]">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#111827] text-white transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 flex flex-col shadow-xl`}>
                <div className="h-16 flex items-center px-6 border-b border-gray-800 bg-[#0B101B]">
                    <span className="text-xl font-display font-bold tracking-tight text-white flex items-center gap-2">
                        <Shield size={20} className="text-retroRed" /> VINTRO
                    </span>
                </div>
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                    <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'dashboard' ? 'bg-retroRed text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}><LayoutDashboard size={20} /> Tổng quan</button>
                    <button onClick={() => setActiveTab('products')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'products' ? 'bg-retroRed text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}><ShoppingBag size={20} /> Sản phẩm</button>
                    <button onClick={() => setActiveTab('inventory')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'inventory' ? 'bg-retroRed text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}><Warehouse size={20} /> Kho</button>
                    <button onClick={() => setActiveTab('orders')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-retroRed text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}><ClipboardList size={20} /> Đơn hàng</button>
                    <button onClick={() => setActiveTab('customers')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'customers' ? 'bg-retroRed text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}><Users size={20} /> Khách hàng</button>
                </nav>
                <div className="p-4 border-t border-gray-800 bg-[#0B101B]">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <img src={user.avatar} alt="Admin" className="w-9 h-9 rounded-full bg-gray-700 object-cover border border-gray-600" onError={(e) => e.currentTarget.src = `https://ui-avatars.com/api/?name=${user.name}`} />
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold truncate text-white">{user.name}</p>
                            <p className="text-xs text-gray-500">Super Admin</p>
                        </div>
                    </div>
                    <Link to="/" className="flex items-center gap-3 w-full px-4 py-2 text-sm font-bold text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"><LogOut size={18} /> Về cửa hàng</Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden h-screen">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm flex-shrink-0 z-20">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-full"><Menu size={24} /></button>
                        <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                            {activeTab === 'dashboard' ? 'Tổng quan hệ thống' : activeTab === 'products' ? 'Quản lý sản phẩm' : activeTab === 'inventory' ? 'Quản lý kho hàng' : activeTab === 'orders' ? 'Quản lý đơn hàng' : 'Quản lý người dùng'}
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-gray-400 hover:text-navy hover:bg-gray-100 rounded-full transition-colors relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-retroRed rounded-full border border-white"></span>
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-10 bg-[#F3F4F6]">
                    {activeTab === 'dashboard' && renderDashboardOverview()}
                    {activeTab === 'products' && renderProducts()}
                    {activeTab === 'inventory' && renderInventory()}
                    {activeTab === 'orders' && renderOrders()}
                    {activeTab === 'customers' && renderCustomers()}
                </main>
            </div>

            {/* PRODUCT MODAL */}
            {isProductModalOpen && editingProduct && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-bold text-navy flex items-center gap-2">
                                {editingProduct.id || editingProduct._id ? <Edit size={18} className="text-blue-600" /> : <Plus size={18} className="text-green-600" />}
                                {editingProduct.id || editingProduct._id ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
                            </h3>
                            <button onClick={() => setIsProductModalOpen(false)} className="text-gray-400 hover:text-black transition-colors bg-white p-1 rounded-full border border-gray-200 hover:border-gray-400"><X size={20} /></button>
                        </div>

                        <form onSubmit={handleProductSubmit} className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Tên sản phẩm <span className="text-red-500">*</span></label>
                                    <input type="text" required value={editingProduct.name} onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:ring-1 focus:ring-black focus:outline-none transition-all" placeholder="Nhập tên sản phẩm..." />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Danh mục</label>
                                    <select
                                        value={editingProduct.category}
                                        onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value, type: '' })}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:outline-none bg-white"
                                    >
                                        {Object.keys(CATEGORY_STRUCTURE).map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Loại (Type)</label>
                                    <select
                                        value={editingProduct.type || ''}
                                        onChange={e => setEditingProduct({ ...editingProduct, type: e.target.value })}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:outline-none bg-white"
                                    >
                                        <option value="">-- Chọn loại --</option>
                                        {editingProduct.category && CATEGORY_STRUCTURE[editingProduct.category]?.map(t => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-xs font-bold uppercase mb-2 text-gray-600">Quản lý Size</label>
                                    <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                        {COMMON_SIZES.map(size => (
                                            <button
                                                key={size}
                                                type="button"
                                                onClick={() => toggleSize(size)}
                                                className={`px-3 py-1.5 text-xs font-bold rounded border transition-all flex items-center gap-1.5 ${editingProduct.sizes?.includes(size)
                                                        ? 'bg-black text-white border-black shadow-sm'
                                                        : 'bg-white text-gray-400 border-gray-200 hover:border-gray-400'
                                                    }`}
                                            >
                                                {editingProduct.sizes?.includes(size) && <CheckCircle2 size={12} />}
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Giá (VNĐ) <span className="text-red-500">*</span></label>
                                    <input type="number" min="0" required value={editingProduct.price} onChange={e => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:outline-none" />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Tồn kho <span className="text-red-500">*</span></label>
                                    <input type="number" min="0" required value={editingProduct.countInStock || editingProduct.stock} onChange={e => setEditingProduct({ ...editingProduct, stock: Number(e.target.value), countInStock: Number(e.target.value) })} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:outline-none" />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Giảm giá (%)</label>
                                    <input type="number" min="0" max="100" value={editingProduct.discount || 0} onChange={e => setEditingProduct({ ...editingProduct, discount: Number(e.target.value) })} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:outline-none" />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Đánh giá</label>
                                    <StarRating rating={editingProduct.rating} onRatingChange={(newRating) => setEditingProduct({ ...editingProduct, rating: newRating })} />
                                </div>

                                <div className="flex items-center pt-2">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" checked={editingProduct.isNew || false} onChange={e => setEditingProduct({ ...editingProduct, isNew: e.target.checked })} className="w-5 h-5 accent-retroRed rounded cursor-pointer" />
                                        <span className="text-sm font-bold text-navy select-none">Sản phẩm mới</span>
                                    </label>
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">URL Hình ảnh chính <span className="text-red-500">*</span></label>
                                    <input type="text" required value={editingProduct.image} onChange={e => setEditingProduct({ ...editingProduct, image: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:outline-none" placeholder="https://..." />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Hình ảnh bổ sung (Mỗi dòng 1 link)</label>
                                    <textarea rows={2} value={additionalImagesInput} onChange={e => setAdditionalImagesInput(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:outline-none resize-none" placeholder="https://image2.jpg&#10;https://image3.jpg" />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Mô tả</label>
                                    <textarea rows={3} value={editingProduct.description} onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-black focus:outline-none resize-none" placeholder="Thông tin sản phẩm..." />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-gray-100 flex gap-4">
                                <button type="button" onClick={() => setIsProductModalOpen(false)} className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-lg font-bold uppercase text-sm hover:bg-gray-200 transition-colors">
                                    Hủy bỏ
                                </button>
                                <button type="submit" className="flex-1 bg-black text-white py-3 rounded-lg font-bold uppercase text-sm hover:bg-retroRed transition-colors flex justify-center gap-2 shadow-lg shadow-gray-200">
                                    <Save size={18} /> Lưu sản phẩm
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* USER EDIT MODAL */}
            {isUserModalOpen && editingUser && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-bold text-navy">Chỉnh sửa người dùng</h3>
                            <button onClick={() => setIsUserModalOpen(false)} className="text-gray-400 hover:text-black transition-colors"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleUserSubmit} className="p-6 space-y-5">
                            <div className="flex justify-center mb-2">
                                <div className="w-20 h-20 rounded-full border border-gray-200 overflow-hidden bg-gray-50">
                                    <img src={editingUser.avatar || `https://ui-avatars.com/api/?name=${editingUser.name}`} className="w-full h-full object-cover" alt="" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Link Avatar (URL)</label>
                                <input type="text" placeholder="https://..." value={editingUser.avatar || ''} onChange={e => setEditingUser({ ...editingUser, avatar: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:border-black focus:outline-none" />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Tên hiển thị</label>
                                <input type="text" required value={editingUser.name} onChange={e => setEditingUser({ ...editingUser, name: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:border-black focus:outline-none" />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase mb-1.5 text-gray-600">Email (Chỉ đọc)</label>
                                <input type="email" disabled value={editingUser.email} className="w-full border border-gray-200 bg-gray-100 rounded-lg px-4 py-2 text-sm text-gray-500" />
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex items-center gap-3">
                                <input type="checkbox" id="isAdminCheckbox" checked={editingUser.isAdmin || false} onChange={e => setEditingUser({ ...editingUser, isAdmin: e.target.checked })} className="w-5 h-5 accent-retroRed rounded cursor-pointer" />
                                <label htmlFor="isAdminCheckbox" className="text-sm font-bold text-navy cursor-pointer select-none">Cấp quyền Quản trị viên (Admin)</label>
                            </div>

                            <button type="submit" className="w-full bg-black text-white py-3 rounded-lg font-bold uppercase text-sm hover:bg-retroRed transition-colors flex justify-center gap-2 shadow-lg"><Save size={18} /> Lưu thay đổi</button>
                        </form>
                    </div>
                </div>
            )}

            {/* VIEW ORDER MODAL */}
            {viewingOrder && <OrderDetailModal order={viewingOrder} onClose={() => setViewingOrder(null)} />}

        </div>
    );
};

export default AdminDashboard;