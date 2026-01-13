import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

// Sử dụng đường dẫn tương đối để Vite Proxy xử lý
const BASE_URL = '/api'; 

const axiosClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000 
});

const getLocalAccessToken = () => {
    const token = localStorage.getItem('access_token');
    return (token && token !== 'undefined') ? token : null;
};

const getLocalRefreshToken = () => {
    const token = localStorage.getItem('refresh_token');
    return (token && token !== 'undefined') ? token : null;
};

axiosClient.interceptors.request.use(
    async (config) => {
        const token = getLocalAccessToken();
        if (token) {
            // Backend middleware check header 'token' với format 'Bearer ...'
            config.headers['token'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

axiosClient.interceptors.response.use(
    (response) => {
        return response.data;
    },
    async (error) => {
        const originalRequest = error.config;

        // Xử lý lỗi 403/401 khi token hết hạn
        if (error.response && (error.response.status === 403 || error.response.status === 401) && !originalRequest._retry) {
            originalRequest._retry = true;
            const refreshToken = getLocalRefreshToken();

            if (refreshToken) {
                try {
                    const res = await axios.post(`${BASE_URL}/user/refresh-token`, {
                        refresh_token: refreshToken
                    });

                    if (res.data && res.data.status === 'OK') {
                        const { access_token } = res.data;
                        localStorage.setItem('access_token', access_token);
                        
                        // Gắn token mới và gọi lại request
                        originalRequest.headers['token'] = `Bearer ${access_token}`;
                        return axiosClient(originalRequest);
                    }
                } catch (refreshError) {
                    // Refresh thất bại -> Logout
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    localStorage.removeItem('vintro_user');
                    window.location.href = '/#/login'; 
                }
            } else {
                window.location.href = '/#/login';
            }
        }
        return Promise.reject(error);
    }
);

export default axiosClient;