
import React from 'react';

interface RecruitmentProcessProps {
  currentStage?: number; // 0-4
  onStartExam?: () => void;
}

const RecruitmentProcess: React.FC<RecruitmentProcessProps> = ({ currentStage, onStartExam }) => {
  const steps = [
    { id: 0, title: '在线投递', desc: '简历初筛' },
    { id: 1, title: '笔试/初试', desc: '专业评估' },
    { id: 2, title: '复试/终审', desc: '综合面试' },
    { id: 3, title: '录用通知', desc: '发放 Offer' },
    { id: 4, title: '正式入职', desc: '开启旅程' },
  ];

  const isUserProcess = currentStage !== undefined;

  return (
    <section className="py-20 bg-gray-50 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-black text-gray-900">
            {isUserProcess ? '我的求职进度' : '招聘流程'}
          </h2>
          <div className="w-12 h-1 bg-[#0081C9] mx-auto mt-4 rounded-full"></div>
          {isUserProcess && (
            <div className="mt-6 flex flex-col items-center">
              <p className="text-[#0081C9] font-bold text-lg">您目前处于：{steps[currentStage].title}</p>
              {currentStage === 1 && (
                <button 
                  onClick={onStartExam}
                  className="mt-4 px-8 py-3 bg-[#0081C9] text-white rounded-full font-black shadow-lg hover:shadow-blue-200 hover:scale-105 transition-all"
                >
                  进入 C++ 专业笔试
                </button>
              )}
            </div>
          )}
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center space-y-8 md:space-y-0 relative">
          {/* Connector Line for Desktop */}
          <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gray-200 z-0"></div>
          
          {steps.map((item, index) => {
            const isCompleted = isUserProcess && index < currentStage;
            const isCurrent = isUserProcess && index === currentStage;
            const isClickable = item.id === 1 && onStartExam; // 笔试/初试步骤可点击

            return (
              <div 
                key={item.id} 
                className={`flex flex-col items-center relative z-10 group w-full md:w-auto ${isClickable ? 'cursor-pointer' : ''}`}
                onClick={isClickable ? onStartExam : undefined}
              >
                <div className={`
                  w-24 h-24 rounded-full flex items-center justify-center border-4 transition-all shadow-md
                  ${isCurrent ? 'bg-white border-[#0081C9] scale-110 ring-4 ring-blue-100 animate-pulse' : 
                    isCompleted ? 'bg-[#0081C9] border-[#0081C9]' : 'bg-white border-gray-100 group-hover:border-[#0081C9]'}
                  ${isClickable ? 'hover:scale-105 hover:shadow-lg' : ''}
                `}>
                  {isCompleted ? (
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                  ) : (
                    <span className={`text-2xl font-black ${isCurrent ? 'text-[#0081C9]' : 'text-gray-400 group-hover:text-[#0081C9]'}`}>
                      {String(item.id + 1).padStart(2, '0')}
                    </span>
                  )}
                </div>
                <h4 className={`mt-6 text-lg font-bold ${isCurrent ? 'text-[#0081C9]' : 'text-gray-900'} ${isClickable ? 'group-hover:text-[#0081C9] transition-colors' : ''}`}>
                  {item.title}
                  {isClickable && !isUserProcess && (
                    <span className="ml-2 text-xs text-[#0081C9] opacity-75">(点击进入)</span>
                  )}
                </h4>
                <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default RecruitmentProcess;
