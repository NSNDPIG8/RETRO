
import { User, Order, Product } from '../AuthPage/types';
import axiosClient from './axiosClient';
import { PRODUCTS } from '../constants';

const KEYS = {
    USER: 'vintro_user',
};

const mapProduct = (p: any): Product => ({
    id: p._id,
    _id: p._id,
    name: p.name,
    category: p.category || 'Áo',
    price: p.price,
    image: p.image,
    description: p.description || '',
    sizes: p.sizes || [], // FIX: Lấy sizes từ dữ liệu backend trả về
    stock: p.countInStock || p.stock || 0,
    countInStock: p.countInStock || p.stock || 0,
    images: p.images || [],
    isNew: p.isNew,
    type: p.type,
    discount: p.discount,
    rating: p.rating
});

export const mockApi = {
    // --- AUTHENTICATION ---

    getCurrentUser: (): User | null => {
        const stored = localStorage.getItem(KEYS.USER);
        return stored ? JSON.parse(stored) : null;
    },

    login: async (credentials: { email: string; password?: string }): Promise<User> => {
        const { email, password } = credentials;
        const payload = { email, password: password || 'password123' };

        try {
            const res: any = await axiosClient.post('/user/sign-in', payload);

            if (res.status === 'OK') {
                const { access_token, refresh_token, data } = res;

                localStorage.setItem('access_token', access_token);
                localStorage.setItem('refresh_token', refresh_token);

                const user: User = {
                    name: data.name,
                    email: data.email,
                    avatar: data.avatar || `https://ui-avatars.com/api/?name=${data.name}`,
                    phone: data.phone,
                    id: data._id,
                    isAdmin: data.isAdmin
                };

                localStorage.setItem(KEYS.USER, JSON.stringify(user));
                return user;
            } else {
                throw new Error(res.message);
            }
        } catch (error) {
            throw error;
        }
    },

    register: async (userData: any): Promise<User> => {
        try {
            const payload = {
                name: userData.name,
                email: userData.email,
                password: userData.password || 'password123',
                confirmPassword: userData.confirmPassword || 'password123',
                phone: userData.phone
            };

            const res: any = await axiosClient.post('/user/sign-up', payload);

            if (res.status === 'OK') {
                return {
                    name: userData.name,
                    email: userData.email,
                    avatar: `https://ui-avatars.com/api/?name=${userData.name}`,
                    phone: userData.phone
                };
            } else {
                throw new Error(res.message);
            }
        } catch (error) {
            throw error;
        }
    },

    logout: async () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem(KEYS.USER);
        try {
            await axiosClient.post('/user/log-out');
        } catch (e) {
            console.warn("Logout failed", e);
        }
    },

    // --- USERS MANAGEMENT (ADMIN) ---
    getAllUsers: async (): Promise<User[]> => {
        try {
            const res: any = await axiosClient.get('/user/get-all-user');
            if (res.status === 'OK') {
                return res.data.map((u: any) => ({
                    id: u._id,
                    name: u.name,
                    email: u.email,
                    phone: u.phone,
                    avatar: u.avatar || `https://ui-avatars.com/api/?name=${u.name}`,
                    isAdmin: u.isAdmin
                }));
            }
            return [];
        } catch (e) {
            console.warn("Failed to fetch users, returning mock users for dev", e);
            return [
                {
                    id: "1",
                    name: "Nguyễn Văn A",
                    email: "user@example.com",
                    phone: "0901234567",
                    avatar: "https://ui-avatars.com/api/?name=Nguyen+Van+A",
                    isAdmin: false
                },
                {
                    id: "2",
                    name: "Admin User",
                    email: "admin@reetro.com",
                    phone: "0999888777",
                    avatar: "https://ui-avatars.com/api/?name=Admin+User&background=random",
                    isAdmin: true
                }
            ];
        }
    },

    updateUser: async (id: string, data: any): Promise<User> => {
        const res: any = await axiosClient.put(`/user/update-user/${id}`, data);
        if (res.status === 'OK') return res.data;
        throw new Error(res.message);
    },

    deleteUser: async (id: string): Promise<boolean> => {
        const res: any = await axiosClient.delete(`/user/delete-user/${id}`);
        if (res.status === 'OK') return true;
        throw new Error(res.message);
    },

    // --- PRODUCTS ---
    getAllProducts: async (params = {}): Promise<Product[]> => {
        try {
            const res: any = await axiosClient.get('/product/all', { params });
            if (res.status === 'OK' && Array.isArray(res.data) && res.data.length > 0) {
                return res.data.map(mapProduct);
            }
            return PRODUCTS;
        } catch (e) {
            console.warn("API Error, falling back to mock data", e);
            return PRODUCTS;
        }
    },

    getProductDetail: async (id: string): Promise<Product | null> => {
        try {
            const res: any = await axiosClient.get(`/product/details/${id}`);
            if (res.status === 'OK') {
                return mapProduct(res.data);
            }
            return PRODUCTS.find(p => p.id.toString() === id.toString()) || null;
        } catch (e) {
            return PRODUCTS.find(p => p.id.toString() === id.toString()) || null;
        }
    },

    createProduct: async (data: any): Promise<boolean> => {
        const res: any = await axiosClient.post(`/product/create`, data);
        if (res.status === 'OK') return true;
        throw new Error(res.message);
    },

    updateProduct: async (id: string | number, data: any): Promise<boolean> => {
        const res: any = await axiosClient.put(`/product/update/${id}`, data);
        if (res.status === 'OK') return true;
        throw new Error(res.message);
    },

    deleteProduct: async (id: string | number): Promise<boolean> => {
        const res: any = await axiosClient.delete(`/product/delete/${id}`);
        if (res.status === 'OK') return true;
        throw new Error(res.message);
    },

    // --- ORDERS ---
    getOrders: async (userEmail?: string): Promise<Order[]> => {
        return [];
    },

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
                itemsPrice: orderData.itemsPrice || orderData.total,
                shippingPrice: orderData.shippingFee || 0,
                totalPrice: orderData.totalPrice || orderData.total,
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

    submitContact: async (data: any): Promise<boolean> => {
        // Nếu bạn muốn log data ra để kiểm tra
        console.log("Contact Data:", data);

        await new Promise(r => setTimeout(r, 1000));
        return true;
    }
};
