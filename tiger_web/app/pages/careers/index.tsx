import React, { useState } from 'react';
import Hero from './Hero';
import JobBoard from './JobBoard';
import RecruitmentProcess from './RecruitmentProcess';
import AuthModal from './AuthModal';
import MockExam from './MockExam';

const CareersPage: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isExamOpen, setIsExamOpen] = useState(false);
  const [userPhone, setUserPhone] = useState<string | null>(null);
  const [currentStage, setCurrentStage] = useState<number | undefined>(undefined);

  const handleLoginSuccess = (phone: string, userData?: any) => {
    setUserPhone(phone);
    // 从后端获取用户的当前阶段，如果没有则默认为1（笔试阶段）
    setCurrentStage(userData?.currentStage ?? 1);
  };

  const handleStartExam = () => {
    setIsExamOpen(true);
  };

  const handleBackFromExam = () => {
    setIsExamOpen(false);
  };

  if (isExamOpen) {
    return <MockExam onBack={handleBackFromExam} />;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* 顶部登录按钮 */}
      <div className="fixed top-24 right-4 z-40">
        {userPhone ? (
          <div className="flex items-center space-x-3 bg-white rounded-lg shadow-lg px-4 py-2 border border-gray-200">
            <span className="text-sm text-gray-700">已登录：{userPhone}</span>
            <button
              onClick={() => {
                setUserPhone(null);
                setCurrentStage(undefined);
              }}
              className="text-xs text-gray-500 hover:text-[#0081C9] transition-colors"
            >
              退出
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-6 py-2 bg-[#0081C9] text-white rounded-lg font-bold shadow-lg hover:bg-[#006ca8] transition-all flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>登录/注册</span>
          </button>
        )}
      </div>

      <Hero 
        onLoginClick={() => setIsAuthModalOpen(true)}
        isLoggedIn={!!userPhone}
        userPhone={userPhone}
      />
      <RecruitmentProcess currentStage={currentStage} onStartExam={handleStartExam} />
      <JobBoard />
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default CareersPage;
