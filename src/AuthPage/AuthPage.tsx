
import React, { useState } from 'react';
import { useNavigate } from '../context/CartContext';
import { User } from './types';
import { Facebook, Mail, Lock, User as UserIcon, Phone, Eye, EyeOff, Loader2 } from 'lucide-react';
import VintroLogo from '../components/VintroLogo';
import { mockApi } from '../utils/mockApi';

interface AuthPageProps {
  onLogin: (user: User) => void;
}

interface InputFieldProps {
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  icon: any;
  isPassword?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({ 
  type, 
  value, 
  onChange, 
  placeholder, 
  icon: Icon, 
  isPassword = false 
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
            <Icon size={18} />
        </div>
        <input 
            type={isPassword ? (showPassword ? "text" : "password") : type}
            required
            value={value}
            onChange={onChange}
            className="w-full bg-[#F5F5F5] border border-transparent px-4 py-3.5 pl-12 text-sm text-[#333] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-black focus:shadow-sm rounded-lg transition-all duration-300"
            placeholder={placeholder}
        />
        {isPassword && (
            <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors"
                tabIndex={-1}
            >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        )}
    </div>
  );
};

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UX States
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        if (isLogin) {
            const user = await mockApi.login({ email, password });
            
            onLogin(user);
            
            if (user.isAdmin) {
                console.log("User is Admin, redirecting to /admin");
                navigate('/admin');
            } else {
                console.log("User is Customer, redirecting to /account");
                navigate('/account');
            }
        } else {
            if (password !== confirmPassword) {
                setError('Mật khẩu nhập lại không khớp.');
                setIsLoading(false);
                return;
            }
            
            await mockApi.register({
                name,
                email,
                password,
                confirmPassword: password,
                phone
            });
            
            alert("Đăng ký thành công! Vui lòng đăng nhập.");
            setIsLogin(true);
            // Reset form
            setPassword('');
            setConfirmPassword('');
        }
    } catch (err: any) {
        console.error("Auth Error:", err);
        const errorMessage = typeof err === 'string' ? err : (err.message || 'Có lỗi xảy ra, vui lòng thử lại.');
        setError(errorMessage);
    } finally {
        setIsLoading(false);
    }
  };

  const toggleMode = () => {
      setIsLogin(!isLogin);
      setError('');
      setEmail('');
      setPassword('');
      setName('');
      setPhone('');
      setConfirmPassword('');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-sans pt-28 pb-20 flex justify-center items-center px-4">
      
      <div className="w-full max-w-[480px] bg-white p-8 md:p-10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] animate-slide-up border border-gray-100">
        
        {/* Header */}
        <div className="text-center mb-8">
             <div className="flex justify-center mb-4">
                <VintroLogo className="h-10" />
             </div>
             <h1 className="text-3xl font-display font-bold text-[#1A1A1A] uppercase tracking-tight mb-2">
                {isLogin ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
             </h1>
             <p className="text-sm text-gray-500">
                {isLogin ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
                <button 
                    onClick={toggleMode}
                    className="font-bold text-retroRed hover:underline cursor-pointer transition-colors"
                    type="button"
                >
                    {isLogin ? 'Đăng ký ngay' : 'Đăng nhập ngay'}
                </button>
             </p>
        </div>

        {/* Error Message */}
        {error && (
            <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 text-sm text-center font-medium border border-red-100 rounded-lg flex items-center justify-center gap-2 animate-fade-in">
                <span>⚠️</span> {error}
            </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {!isLogin && (
                <>
                    <div className="grid grid-cols-2 gap-4">
                        <InputField 
                            type="text" 
                            value={name} 
                            onChange={(e: any) => setName(e.target.value)} 
                            placeholder="Họ và tên" 
                            icon={UserIcon} 
                        />
                         <InputField 
                            type="tel" 
                            value={phone} 
                            onChange={(e: any) => setPhone(e.target.value)} 
                            placeholder="SĐT" 
                            icon={Phone} 
                        />
                    </div>
                </>
            )}

            <InputField 
                type="email" 
                value={email} 
                onChange={(e: any) => setEmail(e.target.value)} 
                placeholder="Địa chỉ Email" 
                icon={Mail} 
            />

            <InputField 
                type="password" 
                value={password} 
                onChange={(e: any) => setPassword(e.target.value)} 
                placeholder="Mật khẩu" 
                icon={Lock} 
                isPassword 
            />

            {!isLogin && (
                <InputField 
                    type="password" 
                    value={confirmPassword} 
                    onChange={(e: any) => setConfirmPassword(e.target.value)} 
                    placeholder="Nhập lại mật khẩu" 
                    icon={Lock} 
                    isPassword 
                />
            )}

            {isLogin && (
                <div className="text-right -mt-1">
                    <a href="#" className="text-xs font-bold text-gray-400 hover:text-black transition-colors">Quên mật khẩu?</a>
                </div>
            )}

            <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-[#1A1A1A] text-white py-4 mt-2 rounded-lg font-bold text-sm hover:bg-retroRed hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 group"
            >
                {isLoading ? (
                    <>
                        <Loader2 size={18} className="animate-spin" /> Đang xử lý...
                    </>
                ) : (
                    isLogin ? 'Đăng nhập' : 'Đăng ký'
                )}
            </button>
        </form>

        <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-4 text-gray-400 font-bold tracking-wider">Hoặc tiếp tục với</span>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
             <button type="button" className="flex items-center justify-center gap-2 bg-[#F5F5F5] text-[#333] h-12 rounded-lg hover:bg-blue-50 hover:text-[#3B5998] hover:border-blue-100 border border-transparent transition-all text-xs font-bold">
                <Facebook size={18} fill="currentColor" className="opacity-80" /> Facebook
             </button>
             <button type="button" className="flex items-center justify-center gap-2 bg-[#F5F5F5] text-[#333] h-12 rounded-lg hover:bg-red-50 hover:text-[#E04F34] hover:border-red-100 border border-transparent transition-all text-xs font-bold">
                <span className="font-serif font-black text-lg leading-none opacity-80">G+</span> Google
             </button>
        </div>

      </div>
    </div>
  );
};

export default AuthPage;
