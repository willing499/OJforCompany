import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import MediaRenderer from '../../components/MediaRenderer';
import { useLanguage } from '../../contexts/LanguageContext';

const MotionDiv = motion.div as any;

const Electronics: React.FC = () => {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>('case1');

  // 案例数据 - 每个案例可以有不同的布局类型
  const cases = [
    
    
    {
      id: 'case1',
      title: '01. 发动机典型部件内流场计算网格生成',
      subtitle: 'Mesh Generation for Internal Flowfield Computations of Representative Engine Components',
      description: ' ',
      layoutType: 'comparison', // 对比布局（类似 Biomechanics）
      // 对比部分数据 - 多个对比部分
      comparisonSections: [
        {
          title: '应用需求与挑战',
          description: ' ',
          images: [
            { src: '/image/Turbomachinery/发动机典型部件内流场计算网格生成.png', alt: '提供的网格', title: '发动机典型部件内流场计算网格生成' },
            { src: '/image/Turbomachinery/发动机周期面生成流程.png', alt: '提供的网格', title: '发动机周期面生成流程' },
            
          ]
        },
        {
          title: '跨尺寸模型单元疏密控制技术',
          description: '研究细小特征的自动识别算法和局部网格加密技术发展网格疏密光滑过渡的计算模型和算法，实现跨尺寸模型高质量、高性价比的疏密可控过渡',
          images: [
            {
              left: { src: '/image/Turbomachinery/发动机前尾缘.png', alt: '提供的网格', title: '前尾缘' },
              right: { src: '/image/Turbomachinery/发动机叶片.png', alt: '我们的算法', title: '叶片' }
            },
            {
              left: { src: '/image/Turbomachinery/发动机气膜冷却孔.png', alt: '提供的网格', title: '气膜冷却孔' },
              right: { src: '/image/Turbomachinery/发动机内冷流道.png', alt: '我们的算法', title: '内冷流道' }
            },
            {
              left: { src: '/image/Turbomachinery/发动机尾迹.png', alt: '提供的网格', title: '尾迹' },
              right: { src: '/image/Turbomachinery/发动机叶顶间隙.png', alt: '我们的算法', title: '叶顶间隙' }
            }
          ]
        },
        {
          title: '数值计算结果',
          description: ' ',
          images: [
            {
              left: { src: '/image/Turbomachinery/发动机数值计算Rotor67压气机.png', alt: '提供的网格', title: 'NASA Rotor67压气机' },
              right: { src: '/image/Turbomachinery/发动机数值计算Stage35压气机.png', alt: '我们的算法', title: 'NASA Stage35压气机' }
            },
            {
              left: { src: '/image/Turbomachinery/发动机数值计算C3X涡轮.png', alt: '提供的网格', title: 'NASA C3X涡轮' },
              right: { src: '/image/Turbomachinery/发动机数值计算ACE涡轮.png', alt: '我们的算法', title: 'Rolls-Royce ACE涡轮' }
            }
          ]
        },
        
      ]
    },

    {
      id: 'case2',
      title: '02. 燃烧室',
      subtitle: 'Combustion Chamber',
      description: ' ',
      layoutType: 'comparison', // 对比布局（类似 Biomechanics）
      // 对比部分数据 - 多个对比部分
      comparisonSections: [

        {
          title: '跨尺寸模型单元疏密控制技术',
          description: '研究细小特征的自动识别算法和局部网格加密技术发展网格疏密光滑过渡的计算模型和算法，实现跨尺寸模型高质量、高性价比的疏密可控过渡',
          images: [
            {
              left: { src: '/image/Turbomachinery/发动机燃烧室1.png', alt: '提供的网格', title: ' ' },
              right: { src: '/image/Turbomachinery/发动机燃烧室2.png', alt: '我们的算法', title: ' ' }
            },
            {
              left: { src: '/image/Turbomachinery/发动机燃烧室3.png', alt: '提供的网格', title: ' ' },
              right: { src: '/image/Turbomachinery/发动机燃烧室模型非结构混合网格.png', alt: '发动机燃烧室模型非结构混合网格', title: ' ' }
            }
          ]
        }
        
      ]
    },
    
    {
      id: 'case3',
      title: '03. 涡轮',
      subtitle: 'Turbine',
      description: '',
      layoutType: 'comparison', // 对比布局（类似 Biomechanics）
      // 对比部分数据 - 多个对比部分
      comparisonSections: [

        {
          title: '涡轮',
          description: ' ',
          images: [
            { src: '/image/Turbomachinery/两级GE&E3涡轮混合网格.png', alt: '提供的网格', title: '两级GE&E3涡轮混合网格' },

          ]
        }
        
      ]
    },
  ];

// 监听滚动，更新活动区域
   useEffect(() => {
    const handleScroll = () => {
      const sections = cases.map(c => c.id);
      const scrollPosition = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = document.getElementById(sections[i]);
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 平滑滚动到指定区域
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // 渲染网格布局
  const renderGridLayout = (caseItem: any) => (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {caseItem.images?.map((image: any, imgIndex: number) => (
          <div key={imgIndex} className="flex flex-col">
            <div className="relative w-full overflow-hidden rounded-lg bg-slate-100 mb-3 flex items-center justify-center min-h-[200px] sm:min-h-[250px] lg:min-h-[300px]">
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-auto max-w-full max-h-full object-contain hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const placeholder = target.parentElement;
                  if (placeholder) {
                    placeholder.innerHTML = '<div class="w-full h-full flex items-center justify-center text-slate-400 text-sm">图片加载失败</div>';
                  }
                }}
              />
            </div>
            <p className="text-sm text-slate-600 text-center font-medium px-2">{image.title}</p>
          </div>
        ))}
      </div>
    </div>
  );

  // 渲染对比布局 - 支持多个对比部分，支持单张图片和左右对比两种模式
  const renderComparisonLayout = (caseItem: any) => (
    <>
      {caseItem.comparisonSections?.map((section: any, sectionIndex: number) => (
          <MotionDiv
            key={sectionIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: sectionIndex * 0.1 }}
            className="mb-16"
          >
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
              {/* 标题和描述 */}
              <div className="p-8 border-b border-slate-100">
                <h3 className="text-3xl font-bold text-slate-900 mb-4">{section.title}</h3>
                <p className="text-lg text-slate-600 leading-relaxed">
                  {section.description}
                </p>
              </div>
              
              {/* 图片区域 - 浅色背景 */}
              <div className="p-8">
                <div className="space-y-8">
                  {section.images?.map((imageItem: any, imgIndex: number) => (
                    <MediaRenderer key={imgIndex} item={imageItem} index={imgIndex} />
                  ))}
                </div>
            </div>
          </div>
        </MotionDiv>
      ))}
    </>
  );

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
              <Zap className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900">{t('solutionPages.turbomachinery.title')}</h1>
          </div>
          <p className="text-xl text-slate-600 max-w-5xl">
            {t('solutionPages.turbomachinery.description')}
          </p>
        </div>
      </div>

      {/* 页内导航 - 右侧悬浮 */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-40 hidden lg:block">
        <nav className="bg-white rounded-xl shadow-2xl border border-slate-200 p-5 min-w-[200px]">
          <div className="mb-3 pb-3 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">{t('common.quickNav')}</h3>
          </div>
          <div className="space-y-1.5">
            {cases.map((caseItem) => (
              <button
                key={caseItem.id}
                onClick={() => scrollToSection(caseItem.id)}
                className={`block w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === caseItem.id
                    ? 'bg-tiger-600 text-white shadow-md transform scale-105'
                    : 'text-slate-600 hover:bg-tiger-50 hover:text-tiger-600'
                }`}
              >
                {caseItem.title}
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {cases.map((caseItem, caseIndex) => {
          // 对于对比布局，需要特殊处理
          if (caseItem.layoutType === 'comparison') {
            return (
              <React.Fragment key={caseItem.id}>
                {/* 案例标题和统计数据卡片 */}
                <MotionDiv
                  id={caseItem.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: caseIndex * 0.1 }}
                  className="mb-16 scroll-mt-24"
                >
                  <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                    {/* 案例标题 */}
                    <div className="p-8 border-b border-slate-100 bg-gradient-to-r from-tiger-50 to-white">
                      <h2 className="text-3xl font-bold text-slate-900 mb-2">{caseItem.title}</h2>
                      <p className="text-lg text-tiger-600 font-medium mb-4">{caseItem.subtitle}</p>
                      <p className="text-lg text-slate-600 leading-relaxed">
                        {caseItem.description}
                      </p>
                    </div>
                  </div>
                </MotionDiv>

                {/* 对比部分 - 每个部分都是独立的卡片 */}
                {renderComparisonLayout(caseItem)}
              </React.Fragment>
            );
          }

          // 网格布局保持原样
          return (
            <MotionDiv
              key={caseItem.id}
              id={caseItem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: caseIndex * 0.1 }}
              className="mb-16 scroll-mt-24"
            >
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                {/* 案例标题 */}
                <div className="p-8 border-b border-slate-100 bg-gradient-to-r from-tiger-50 to-white">
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">{caseItem.title}</h2>
                  <p className="text-lg text-tiger-600 font-medium mb-4">{caseItem.subtitle}</p>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    {caseItem.description}
                  </p>
                </div>

                {/* 网格布局内容 */}
                {renderGridLayout(caseItem)}
              </div>
            </MotionDiv>
          );
        })}

       
      </div>
    </div>
  );
};

export default Electronics;
