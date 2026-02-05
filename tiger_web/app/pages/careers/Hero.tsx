
import React from 'react';

interface HeroProps {
  onLoginClick?: () => void;
  isLoggedIn?: boolean;
  userPhone?: string | null;
}

const Hero: React.FC<HeroProps> = ({ onLoginClick, isLoggedIn, userPhone }) => {
  return (
    <div className="relative overflow-hidden tiger-gradient pt-16 pb-24 md:pt-24 md:pb-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="w-full md:w-1/2 space-y-6">
            <div className="inline-block px-4 py-1.5 bg-[#e1f0ff] rounded-full text-[#0081C9] text-sm font-semibold tracking-wide uppercase">
              Join Our Team
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 leading-tight">
              寻找<span className="text-[#0081C9]">可信</span>的<br />
              智能伙伴
            </h1>
            <p className="text-lg text-gray-600 max-w-lg leading-relaxed">
              TiGER (Trustworthy intelligent GridDER) 正在寻找充满激情的开拓者，共同定义未来网格生成技术的行业标准。
            </p>
            <div className="flex space-x-4 pt-4">
              {isLoggedIn ? (
                <button 
                  onClick={() => window.location.href = '#jobs'}
                  className="px-8 py-3 bg-[#0081C9] text-white rounded-lg font-bold flex items-center hover:bg-[#006ca8] transition-all shadow-lg"
                >
                  查看职位 <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
              ) : (
                <button 
                  onClick={onLoginClick}
                  className="px-8 py-3 bg-[#0081C9] text-white rounded-lg font-bold flex items-center hover:bg-[#006ca8] transition-all shadow-lg"
                >
                  立刻投递 <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
              )}
              {!isLoggedIn && (
                <button 
                  onClick={onLoginClick}
                  className="px-8 py-3 border-2 border-[#0081C9] text-[#0081C9] rounded-lg font-bold hover:bg-[#e1f0ff] transition-all"
                >
                  登录/注册
                </button>
              )}
            </div>
            {isLoggedIn && userPhone && (
              <div className="pt-4 text-sm text-gray-600">
                <span>已登录：{userPhone}</span>
              </div>
            )}
            <div className="flex space-x-6 pt-6 text-sm font-medium text-gray-500">
              <span className="flex items-center"><svg className="w-4 h-4 mr-1 text-[#0081C9]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg> 五险一金</span>
              <span className="flex items-center"><svg className="w-4 h-4 mr-1 text-[#0081C9]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg> 周末双休</span>
              <span className="flex items-center"><svg className="w-4 h-4 mr-1 text-[#0081C9]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg> 弹性工时</span>
            </div>
          </div>
          
          <div className="hidden md:block w-1/2 relative">
             {/* Decorative Elements */}
             <div className="absolute top-0 right-0 w-full h-full opacity-20 pointer-events-none">
                <svg className="w-full h-full" viewBox="0 0 400 400">
                  <defs>
                    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{stopColor:'#0081C9', stopOpacity:1}} />
                      <stop offset="100%" style={{stopColor:'#0081C9', stopOpacity:0}} />
                    </linearGradient>
                  </defs>
                  <circle cx="200" cy="200" r="150" fill="url(#grad1)" />
                </svg>
             </div>
             <div className="text-right">
                <div className="text-[120px] font-black text-gray-900/5 select-none leading-none">
                  TiGER<br />Careers
                </div>
                <div className="text-4xl font-bold text-gray-900/10 mt-[-40px]">
                  Trustworthy<br />intelligent<br />GridDER
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
