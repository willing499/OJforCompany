
import React, { useState } from 'react';
import { login, register } from '../../services/authApi';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (phone: string, userData?: any) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      if (isRegister) {
        response = await register(phone, password);
      } else {
        response = await login(phone, password);
      }

      if (response.success && response.data) {
        onLoginSuccess(phone, response.data.user);
        onClose();
        // 重置表单
        setPhone('');
        setPassword('');
        setError('');
      } else {
        setError(response.message || '操作失败，请稍后重试');
      }
    } catch (err: any) {
      setError(err.message || '操作失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-black text-gray-900">
              {isRegister ? '新用户注册' : '应聘者登录'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">手机号码</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-gray-400 font-medium">+86</span>
                <input
                  type="tel"
                  required
                  placeholder="请输入手机号"
                  className="w-full pl-14 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0081C9] transition-all"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">密码</label>
              <div className="flex">
                <input
                  type="password"
                  required
                  placeholder="请输入密码（至少 6 位）"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0081C9] transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading || !phone || !password}
              className={`w-full py-4 bg-[#0081C9] text-white font-black rounded-xl shadow-lg hover:shadow-xl hover:bg-[#006ca8] transition-all active:scale-[0.98] ${
                loading || !phone || !password ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {loading ? '处理中...' : (isRegister ? '立即注册' : '登录系统')}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-500">
            {isRegister ? (
              <p>已有账号？ <button onClick={() => setIsRegister(false)} className="text-[#0081C9] font-bold">直接登录</button></p>
            ) : (
              <p>还没有账号？ <button onClick={() => setIsRegister(true)} className="text-[#0081C9] font-bold">立即注册</button></p>
            )}
          </div>
        </div>
        
        <div className="bg-gray-50 px-8 py-4 text-xs text-gray-400 text-center">
          登录即代表您同意 TiGER <a href="#" className="underline">用户协议</a> 与 <a href="#" className="underline">隐私条款</a>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
