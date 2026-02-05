import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../contexts/LanguageContext';

const MotionDiv = motion.div as any;

const Biomechanics: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-white pt-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-tiger-50 to-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link 
            to="/solutions" 
            className="inline-flex items-center text-tiger-600 hover:text-tiger-700 font-medium mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('common.backToSolutions')}
          </Link>
          <div className="flex items-center space-x-4 mb-4">
            <div className="bg-tiger-600 p-3 rounded-lg">
              <Heart className="h-8 w-8 text-white" />
            </div>
            

            <h1 className="text-4xl font-bold text-slate-900">{t('solutions.applications.biomechanics')} (Biomechanics)</h1>
          </div>
          <p className="text-xl text-slate-600 max-w-5xl">
            {t('solutionPages.biomechanics.description')}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* 冠脉树模型网格划分 */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="p-8 border-b border-slate-100">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">{t('solutionPages.biomechanics.coronaryTree.title')}</h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                {t('solutionPages.biomechanics.coronaryTree.description')}
              </p>
            </div>
            <div className="relative p-4 sm:p-6 lg:p-8">
                <div className="flex items-center justify-center">
                  <img 
                    src="/image/Biomechanics/冠脉树模.png" 
                    alt={t('solutionPages.biomechanics.coronaryTree.title')} 
                    className="w-full max-w-2xl h-auto object-contain mx-auto rounded-lg shadow-2xl"
                    onError={(e) => {
                      // 如果图片不存在，显示占位符
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const placeholder = document.createElement('div');
                      placeholder.className = 'w-full h-96 bg-slate-700 rounded-lg flex items-center justify-center text-white/50';
                      placeholder.textContent = t('solutionPages.biomechanics.coronaryTree.title');
                      target.parentElement?.appendChild(placeholder);
                    }}
                  />
                </div>
              </div>
            <div className="p-8 bg-slate-50">
              <div className="space-y-3 text-slate-700">
                <p className="font-semibold text-slate-900">{t('solutionPages.biomechanics.coronaryTree.principles')}</p>
                <ul className="space-y-2 ml-4">
                  {(() => {
                    const principles = t('solutionPages.biomechanics.coronaryTree.principlesList');
                    if (!Array.isArray(principles)) return null;
                    return principles.map((principle: string, index: number) => (
                      <li key={index} className="flex items-start">
                        <span className="text-tiger-600 mr-2">•</span>
                        <span>{principle}</span>
                      </li>
                    ));
                  })()}
                </ul>
              </div>
            </div>
          </div>
        </MotionDiv>


          {/* 整体网格对比 */}
          <MotionDiv
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.6, delay: 0.2 }}
           className="mb-16"
         >
           <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
             <div className="p-8 border-b border-slate-100">
               <h2 className="text-3xl font-bold text-slate-900 mb-4">整体网格对比</h2>
               <p className="text-lg text-slate-600 leading-relaxed">
                 我们的算法相比传统方法，能够生成更加均匀、平滑的网格，避免了局部高密度区域和不规则元素分布。
               </p>
             </div>
             
             {/* 对比图片区域 - 上方显示图片 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 p-4 sm:p-6 lg:p-8">
                 {/* 提供的网格 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/heart1.png" 
                       alt="提供的网格" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2">提供的网格，788376四面体单元</span>
                 </div>
                 
                 {/* 我们的算法 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/heart2.png" 
                       alt="我们的算法" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2">我们的算法，389580四面体单元</span>
                 </div>
               </div>  

           </div>
         </MotionDiv>





        {/* 网格细节对比 */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-16"
        >
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="p-8 border-b border-slate-100">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">网格细节对比</h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                我们的算法相比传统方法，能够生成更加均匀、平滑的网格，避免了局部高密度区域和不规则元素分布。
              </p>
            </div>
            
            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                 {/* 提供的网格 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/heart3.png" 
                       alt="提供的网格" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2">提供的网格</span>
                 </div>
                 
                 {/* 我们的算法 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/heart4.png" 
                       alt="我们的算法" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2">我们的算法</span>
                 </div>
               </div> 

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                 {/* 提供的网格 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/heart5.png" 
                       alt="提供的网格" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2">提供的网格，788376四面体单元</span>
                 </div>
                 
                 {/* 我们的算法 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/heart6.png" 
                       alt="我们的算法" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2">我们的算法，389580四面体单元</span>
                 </div>
               </div> 

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                 {/* 提供的网格 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/heart7.png" 
                       alt="提供的网格" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2">提供的网格</span>
                 </div>
                 
                 {/* 我们的算法 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/heart8.png" 
                       alt="我们的算法" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2">我们的算法</span>
                 </div>
               </div>
             </div> 


            <div className="p-8 bg-slate-50">
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900 mb-4">算法优势</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-lg border border-slate-200">
                    <h4 className="font-semibold text-slate-900 mb-2">传统方法的问题</h4>
                    <ul className="space-y-2 text-slate-600 text-sm">
                      <li className="flex items-start">
                        <span className="text-red-500 mr-2">×</span>
                        <span>局部区域网格密度过高，出现不规则分布</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-red-500 mr-2">×</span>
                        <span>网格元素尺寸不一致，影响计算精度</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-red-500 mr-2">×</span>
                        <span>在弯曲连接处出现拉伸和变形</span>
                      </li>
                    </ul>
                  </div>
                  <div className="bg-tiger-50 p-6 rounded-lg border border-tiger-200">
                    <h4 className="font-semibold text-slate-900 mb-2">TiGER 算法的优势</h4>
                    <ul className="space-y-2 text-slate-600 text-sm">
                      <li className="flex items-start">
                        <span className="text-tiger-600 mr-2">✓</span>
                        <span>网格密度均匀，元素分布一致</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-tiger-600 mr-2">✓</span>
                        <span>表面网格平滑，无局部异常</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-tiger-600 mr-2">✓</span>
                        <span>在复杂几何和连接处保持高质量</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </MotionDiv>

        {/* 技术特点 */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-gradient-to-br from-tiger-50 to-white rounded-2xl p-8 border border-slate-200"
        >
          <h2 className="text-3xl font-bold text-slate-900 mb-6">技术特点</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-tiger-100 rounded-lg flex items-center justify-center mb-4">
                <Heart className="h-6 w-6 text-tiger-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">自适应网格</h3>
              <p className="text-slate-600 text-sm">
                根据血管直径自动调整网格尺寸，确保在狭窄区域和分支处有足够的精度
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-tiger-100 rounded-lg flex items-center justify-center mb-4">
                <Heart className="h-6 w-6 text-tiger-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">均匀分布</h3>
              <p className="text-slate-600 text-sm">
                生成均匀、平滑的网格，避免局部高密度区域和不规则元素
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-tiger-100 rounded-lg flex items-center justify-center mb-4">
                <Heart className="h-6 w-6 text-tiger-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">高质量几何</h3>
              <p className="text-slate-600 text-sm">
                在复杂血管网络和连接处保持高质量的网格生成
              </p>
            </div>
          </div>
        </MotionDiv>


<br />
<br />
<br />

        {/* 整体网格对比 */}
        <MotionDiv
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.6, delay: 0.2 }}
           className="mb-16"
         >
           <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
             <div className="p-8 border-b border-slate-100">
               <h2 className="text-3xl font-bold text-slate-900 mb-4">其他复杂生物结构的三维非结构体网格</h2>
               <p className="text-lg text-slate-600 leading-relaxed">
               在同一复杂几何体内进行多区域分割、材料/属性分配以及局部网格加密的能力，常用于多物理场仿真、生物力学分析或医学工程相关数值计算的前处理阶段。
               </p>
             </div>
             
             {/* 对比图片区域 - 上方显示图片 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 p-4 sm:p-6 lg:p-8">
                 {/* 提供的网格 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/生物1.png" 
                       alt="提供的网格" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2"> </span>
                 </div>
                 
                 {/* 我们的算法 */}
                 <div className="flex flex-col items-center">
                   <div className="w-full flex items-center justify-center mb-4 min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]">
                     <img 
                       src="/image/Biomechanics/生物2.png" 
                       alt="我们的算法" 
                       className="w-full h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <span className="font-semibold text-black text-lg text-center px-2"> </span>
                 </div>
               </div>  

           </div>
         </MotionDiv>



      </div>
    </div>
  );
};

export default Biomechanics;

