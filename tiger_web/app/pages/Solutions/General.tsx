import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Box } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../contexts/LanguageContext';

const MotionDiv = motion.div as any;

const Structural: React.FC = () => {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>('case1');

  // 案例数据
  const cases = [
    {
      id: 'case1',
      title: '01. 卫浴模型',
      subtitle: 'Sanitary Ware Model',
      description: '导入几何模型，设置源网格尺寸，定义背景网格尺寸，划分面网格并检查面网格质量，设置边界层参数并划分体网格。',
      images: [
        { src: '/image/General/卫浴几何模型.png', alt: '几何模型', title: '几何模型' },
        { src: '/image/General/卫浴面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/General/卫浴面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/General/卫浴面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/General/卫浴体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/General/卫浴体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/General/卫浴边界层网格.png', alt: '体网格边界层', title: '体网格边界层' }

      ]
    },
    {
      id: 'case2',
      title: '02. 水泵模型',
      subtitle: 'Water Pump Model',
      description: '导入体网格并检查网格数量与网格质量。该体网格最大非正交角度为79.1428，网格质量良好。残差曲线与监控曲线收敛平稳，计算结果云图符合物理规律，计算收敛性较好。',
      images: [
        { src: '/image/General/水泵几何模型.png', alt: '几何模型', title: '几何模型' },
        { src: '/image/General/水泵面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/General/水泵面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/General/水泵面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/General/水泵体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/General/水泵体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/General/水泵边界层网格.png', alt: '体网格边界层', title: '体网格边界层' }
      ]
    },
    {
      id: 'case3',
      title: '03. 电池包模型',
      subtitle: 'Battery Pack Model',
      description: '导入几何模型，设置源网格尺寸，定义背景网格尺寸，划分面网格并检查面网格质量，设置边界层参数并划分体网格。',
      images: [
        { src: '/image/General/电池包几何模型.png', alt: '几何模型', title: '几何模型' },
        { src: '/image/General/电池包面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/General/电池包面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/General/电池包面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/General/电池包体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/General/电池包体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/General/电池包边界层网格.png', alt: '体网格边界层', title: '体网格边界层' }
      ]
    },
    {
      id: 'case4',
      title: '04. 搅拌罐模型',
      subtitle: 'Stirred Tank',
      description: '导入几何模型，设置源网格尺寸，定义背景网格尺寸，划分面网格并检查面网格质量，设置边界层参数并划分体网格。',
      images: [
        { src: '/image/General/搅拌罐几何模型.png', alt: '几何模型', title: '几何模型' },
        { src: '/image/General/搅拌罐面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/General/搅拌罐面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/General/搅拌罐面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/General/搅拌罐体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/General/搅拌罐体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/General/搅拌罐边界层网格.png', alt: '体网格边界层', title: '体网格边界层' }
      ]
    },
    {
      id: 'case5',
      title: '05. 歧管',
      subtitle: 'Manifold',
      description: '导入几何模型，设置源网格尺寸，定义背景网格尺寸，划分面网格并检查面网格质量，设置边界层参数并划分体网格。',
      images: [
        { src: '/image/Structural/歧管几何模型.png', alt: '几何模型', title: '几何模型' },
        { src: '/image/Structural/歧管面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/Structural/歧管面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/Structural/歧管面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/Structural/歧管体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/Structural/歧管体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/Structural/歧管体网格边界层.png', alt: '体网格边界层', title: '体网格边界层' },
        { src: '/image/Structural/歧管网格质量.png', alt: '体网格质量统计', title: '体网格质量' },
        { src: '/image/Structural/歧管仿真结果.png', alt: '体网格边界层', title: '仿真结果' }
      ]
    },
    {
      id: 'case6',
      title: '06. 排气歧管',
      subtitle: 'Exhaust Manifold',
      description: '导入体网格并检查网格数量与网格质量。该体网格最大非正交角度为79.1428，网格质量良好。残差曲线与监控曲线收敛平稳，计算结果云图符合物理规律，计算收敛性较好。',
      images: [
        { src: '/image/Structural/排气歧管几何模型.png', alt: '3D模型', title: '几何模型' },
        { src: '/image/Structural/排气歧管面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/Structural/排气歧管面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/Structural/排气歧管面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/Structural/排气歧管体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/Structural/排气歧管体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/Structural/排气歧管网格切面.png', alt: '网格切面', title: '网格切面' },
      ]
    },
    {
      id: 'case7',
      title: '07. 吹气工装',
      subtitle: 'Blowing Fixture',
      description: '导入几何模型，设置源网格尺寸，定义背景网格尺寸，划分面网格并检查面网格质量，设置边界层参数并划分体网格。',
      images: [
        { src: '/image/Structural/吹气工装几何模型.png', alt: '几何模型', title: '几何模型' },
        { src: '/image/Structural/吹气工装面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/Structural/吹气工装面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/Structural/吹气工装面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/Structural/吹气工装体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/Structural/吹气工装体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/Structural/吹气工装体网格切面.png', alt: '体网格切面', title: '体网格切面' },

      ]
    },
    {
      id: 'case8',
      title: '08. 轴流风机',
      subtitle: 'Axial Fan Model',
      description: '导入几何模型，设置源网格尺寸，定义背景网格尺寸，划分面网格并检查面网格质量，设置边界层参数并划分体网格。',
      layoutType: 'grid', // 网格布局
      images: [
        { src: '/image/Turbomachinery/轴流风机几何模型.png', alt: '几何模型', title: '几何模型' },
        { src: '/image/Turbomachinery/轴流风机面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/Turbomachinery/轴流风机面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/Turbomachinery/轴流风机面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/Turbomachinery/轴流风机体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/Turbomachinery/轴流风机体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/Turbomachinery/轴流风机边界层网格.png', alt: '体网格边界层', title: '体网格边界层' }
      ]
    },
    {
      id: 'case9',
      title: '09. 离心风机',
      subtitle: 'Centrifugal Fan Model',
      description: '导入几何模型，设置源网格尺寸，定义背景网格尺寸，划分面网格并检查面网格质量，设置边界层参数并划分体网格。',
      layoutType: 'grid', // 网格布局
      images: [
        { src: '/image/Turbomachinery/离心风机几何模型.png', alt: '几何模型', title: '几何模型' },
        { src: '/image/Turbomachinery/离心风机面网格参数设置.png', alt: '面网格参数设置', title: '面网格参数设置' },
        { src: '/image/Turbomachinery/离心风机面网格划分结果.png', alt: '面网格划分结果', title: '面网格划分结果' },
        { src: '/image/Turbomachinery/离心风机面网格质量统计.png', alt: '面网格质量统计', title: '面网格质量统计' },
        { src: '/image/Turbomachinery/离心风机体网格划分结果.png', alt: '体网格划分结果', title: '体网格划分结果' },
        { src: '/image/Turbomachinery/离心风机体网格质量统计.png', alt: '体网格质量统计', title: '体网格质量统计' },
        { src: '/image/Turbomachinery/离心风机边界层网格1.png', alt: '离心风机边界层网格1', title: '离心风机边界层网格1' },
        { src: '/image/Turbomachinery/离心风机边界层网格2.png', alt: '离心风机边界层网格2', title: '离心风机边界层网格2' }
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
      const offset = 100; // 导航栏高度偏移
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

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
              <Box className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900">{t('solutionPages.general.title')}</h1>
          </div>
          <p className="text-xl text-slate-600 max-w-5xl">
            {t('solutionPages.general.description')}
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
        {cases.map((caseItem, caseIndex) => (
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

              {/* 图片网格 */}
              <div className="p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {caseItem.images.map((image, imgIndex) => (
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
            </div>
          </MotionDiv>
        ))}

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
                <Box className="h-6 w-6 text-tiger-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">高质量网格</h3>
              <p className="text-slate-600 text-sm">
                生成高质量的网格，确保在复杂几何结构中有足够的精度和收敛性
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-tiger-100 rounded-lg flex items-center justify-center mb-4">
                <Box className="h-6 w-6 text-tiger-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">边界层处理</h3>
              <p className="text-slate-600 text-sm">
                精确控制边界层参数，包括首层厚度和层数，满足不同工程需求
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-tiger-100 rounded-lg flex items-center justify-center mb-4">
                <Box className="h-6 w-6 text-tiger-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">自动化流程</h3>
              <p className="text-slate-600 text-sm">
                从几何导入到网格生成的完整自动化流程，提高工作效率
              </p>
            </div>
          </div>
        </MotionDiv>
      </div>
    </div>
  );
};

export default Structural;
