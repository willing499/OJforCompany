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

  // 获取翻译后的案例数据
  const cases = React.useMemo(() => {
    // 案例数据 - 每个案例可以有不同的布局类型
    return [
    {
      id: 'case1',
      title: t('solutionPages.electronics.cases.case1.title') || '01. PCB板共节点网格划分',
      subtitle: t('solutionPages.electronics.cases.case1.subtitle') || 'PCB Board Common Node Mesh Division',
      description: t('solutionPages.electronics.cases.case1.description') || '导入几何模型，设置源网格尺寸，定义背景网格尺寸，划分面网格并检查面网格质量，设置边界层参数并划分体网格。',
      layoutType: 'grid',
      images: [
        { src: '/image/Electronic/PCB板1几何模型.png', alt: t('common.geometryModel') || '几何模型', title: t('common.geometryModel') || '几何模型' },
        { src: '/image/Electronic/PCB板1面网格参数设置.png', alt: t('common.surfaceMeshParams') || '面网格参数设置', title: t('common.surfaceMeshParams') || '面网格参数设置' },
        { src: '/image/Electronic/PCB板1面网格划分结果.png', alt: t('common.surfaceMeshResult') || '面网格划分结果', title: t('common.surfaceMeshResult') || '面网格划分结果' },
        { src: '/image/Electronic/PCB板1面网格质量统计.png', alt: t('common.surfaceMeshQuality') || '面网格质量统计', title: t('common.surfaceMeshQuality') || '面网格质量统计' },
        { src: '/image/Electronic/PCB板1体网格划分结果.png', alt: t('common.volumeMeshResult') || '体网格划分结果', title: t('common.volumeMeshResult') || '体网格划分结果' },
        { src: '/image/Electronic/PCB板1体网格质量统计.png', alt: t('common.volumeMeshQuality') || '体网格质量统计', title: t('common.volumeMeshQuality') || '体网格质量统计' },
        { src: '/image/Electronic/PCB板1边界层网格.png', alt: t('common.boundaryLayer') || '体网格边界层', title: t('common.boundaryLayer') || '体网格边界层' }
      ]
    },
    {
      id: 'case2',
      title: t('solutionPages.electronics.cases.case2.title') || '02. 电子封装系统网格生成',
      subtitle: t('solutionPages.electronics.cases.case2.subtitle') || 'Electronic Packaging System Mesh Generation',
      description: t('solutionPages.electronics.cases.case2.description') || '提出并构建统一的拓扑建模框架，依托开源几何引擎 OCCT 实现复杂体–体干涉处理，在此基础上生成自适应几何特征的尺寸函数，并对尺寸梯度进行有效控制，以保证网格尺度的平滑过渡。',
      layoutType: 'comparison',
      comparisonSections: [
        {
          title: t('solutionPages.electronics.cases.case2.comparisonSections.section0.title') || '应用需求与挑战',
          description: t('solutionPages.electronics.cases.case2.comparisonSections.section0.description') || 'CAD模型上事先定义了仿真属性，并需要自动映射到生成的网格；几何体之间可能存在干涉，存在几何缺陷；电子器件之间尺寸跨度大；',
          images: [
            {
              left: { 
                src: '/image/Electronic/ele1.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section0.images.img0.left.alt') || '提供的网格', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section0.images.img0.left.title') || '整个模型最小的特征长度为 9.53 × 10-4mm，最大的特征长度为 9.67mm' 
              },
              right: { 
                src: '/image/Electronic/ele2.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section0.images.img0.right.alt') || '我们的算法', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section0.images.img0.right.title') || '由 Netgen生成的电子封装系统的错误网格' 
              }
            }
          ]
        },
        {
          title: t('solutionPages.electronics.cases.case2.comparisonSections.section1.title') || '关键技术1：几何模型干涉与缺陷的自动处理',
          description: t('solutionPages.electronics.cases.case2.comparisonSections.section1.description') || '针对复杂电磁封装散热结构，提出尺寸自适应网格生成算法，突破几何干涉与局部加密难题。',
          images: [
            {
              left: { 
                src: '/image/Electronic/ele3.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section1.images.img0.left.alt') || '提供的网格', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section1.images.img0.left.title') || '突破几何干涉与局部加密难题' 
              },
              right: { 
                src: '/image/Electronic/ele4.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section1.images.img0.right.alt') || '我们的算法', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section1.images.img0.right.title') || '几何干涉处理效果对比图' 
              }
            }
          ]
        },
        {
          title: t('solutionPages.electronics.cases.case2.comparisonSections.section2.title') || '关键技术2：几何自适应高性价比网格生成',
          description: t('solutionPages.electronics.cases.case2.comparisonSections.section2.description') || '为了避免生成的网格和原始几何模型之间的存在显著差异，在曲率大的地方，尺寸函数需要足够小。',
          images: [
            {
              left: { 
                src: '/image/Electronic/ele5.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section2.images.img0.left.alt') || '提供的网格', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section2.images.img0.left.title') || '邻近加密与曲率加密' 
              },
              right: { 
                src: '/image/Electronic/ele6.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section2.images.img0.right.alt') || '我们的算法', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section2.images.img0.right.title') || '尺寸函数影响效果对比图' 
              }
            }
          ]
        },
        {
          title: t('solutionPages.electronics.cases.case2.comparisonSections.section3.title') || '关键技术3：边界条件和材料属性的自动映射',
          description: t('solutionPages.electronics.cases.case2.comparisonSections.section3.description') || ' ',
          images: [
            {
              left: { 
                src: '/image/Electronic/ele7.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section3.images.img0.left.alt') || '提供的网格', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section3.images.img0.left.title') || '在编程层面几何模型的映射关系' 
              },
              right: { 
                src: '/image/Electronic/ele8.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section3.images.img0.right.alt') || '我们的算法', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section3.images.img0.right.title') || '统一拓扑模型数据结构' 
              }
            }
          ] 
        },
        {
          title: t('solutionPages.electronics.cases.case2.comparisonSections.section4.title') || '结果比较',
          description: t('solutionPages.electronics.cases.case2.comparisonSections.section4.description') || '针对复杂电磁封装散热结构，提出尺寸自适应网格生成算法，突破几何干涉与局部加密难题。',
          images: [
            {
              left: { 
                src: '/image/Electronic/ele9.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section4.images.img0.left.alt') || '提供的网格', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section4.images.img0.left.title') || '结果对比' 
              },
              right: { 
                src: '/image/Electronic/ele10.png', 
                alt: t('solutionPages.electronics.cases.case2.comparisonSections.section4.images.img0.right.alt') || '我们的算法', 
                title: t('solutionPages.electronics.cases.case2.comparisonSections.section4.images.img0.right.title') || '温度对比' 
              }
            }
          ]
        }
      ]
    },
    {
      id: 'case3',
      title: '03. 有限元电磁计算自适应网格生成',
      subtitle: 'Finite Element Electromagnetic Calculation Adaptive Mesh',
      description: '导入体网格并检查网格数量与网格质量。该体网格最大非正交角度为79.1428，网格质量良好。残差曲线与监控曲线收敛平稳，计算结果云图符合物理规律，计算收敛性较好。',
      layoutType: 'comparison', // 对比布局（类似 Biomechanics）

      // 对比部分数据 - 多个对比部分
      comparisonSections: [
        {
          title: '测试案例数值实验',
          description: '8个案例',
          images: [
            { src: '/image/Electronic/有限元数值测试案例.png', alt: '有限元数值测试案例', title: '有限元数值测试案例' },
            { src: '/image/Electronic/有限元数值增长规模控制.png', alt: '有限元数值增长规模控制', title: ' ' },
            { src: '/image/Electronic/有限元数值增长规模控制2.png', alt: '有限元数值增长规模控制', title: ' 四面体单元增长规模控制分析（第5代网格）' },
            { src: '/image/Electronic/有限元伞状圆极化天线.png', alt: '用户输入', title: ' ' },
            { src: '/image/Electronic/有限元保形保拓扑.png', alt: '用户输入', title: '网格保形性及保拓扑性分析' },
            
          ]
        },
        {
          title: '数值仿真结果分析',
          description: ' ',
          images: [
            { src: '/image/Electronic/有限元数值仿真结果.png', alt: '用户输入', title: '期望增长率为 30%，自适应收敛条件为max(|∆S|) < 0.02' },
            
            { src: '/image/Electronic/有限元数值仿真远场系数图.png', alt: '提供的网格', title: '计算收敛的远场方向系数图' },
            { src: '/image/Electronic/有限元数值仿真结果曲线图.png', alt: '提供的网格', title: '最终网格二维辐射特性后处理结果比较（xoz 面）' },

          ]
        }
      ]
    },
    

    {
      id: 'case4',
      title: '04. 高频电磁计算的TAU网格和PHI网格技术',
      subtitle: 'TAU and PHI Mesh Technology for High-Frequency Electromagnetic Calculation',
      description: ' ',
      layoutType: 'comparison', // 对比布局（类似 Biomechanics）

      // 对比部分数据 - 多个对比部分
      comparisonSections: [
        {
          title: 'TAU网格',
          description: 'TAU网格技术流程',
          images: [
            { src: '/image/Electronic/高频TAU流程.png', alt: '用户输入', title: '高频TAU流程' },
            { src: '/image/Electronic/高频几何预处理错误.png', alt: '用户输入', title: '几何预处理错误' },
            { src: '/image/Electronic/高频TAU我们网格.png', alt: '用户输入', title: 'TiGER' },
            { src: '/image/Electronic/高频TAUHFSS.png', alt: '用户输入', title: 'HFSS' },

          ]
        },
        {
          title: 'PHI网格',
          description: 'PHI网格技术流程',
          images: [
            { src: '/image/Electronic/高频PHI.png', alt: '用户输入', title: '高频PHI流程' },
            { src: '/image/Electronic/高频PHI结果.png', alt: '用户输入', title: '几何预处理错误' },
            { src: '/image/Electronic/高频PHI优劣势.png', alt: '用户输入', title: '高频PHI优劣势' },
            
          ]
        }
      ]
    },

    {
      id: 'case5',
      title: '05. 面向半导体工艺和器件模拟的八叉树四面体网格生成技术',
      subtitle: 'Octree Tetrahedral Mesh Generation for Semiconductor Process and Device Simulation',
      description: '导入体网格并检查网格数量与网格质量。该体网格最大非正交角度为79.1428，网格质量良好。残差曲线与监控曲线收敛平稳，计算结果云图符合物理规律，计算收敛性较好。',
      layoutType: 'comparison', // 对比布局（类似 Biomechanics）

      // 对比部分数据 - 多个对比部分
      comparisonSections: [
        {
          title: '开发背景与网格需求',
          description: '输入几何包含大量离散三角面片，每个半导体区域由一组封闭面片组成，存在大量微小、复杂特征。',
          images: [
            { src: '/image/Electronic/八叉树需求.png', alt: '用户输入', title: '开发背景与网格需求' },
            { src: '/image/Electronic/八叉树半导体几何模型.png', alt: '用户输入', title: '半导体几何模型' },
            { src: '/image/Electronic/八叉树整体流程.png', alt: '用户输入', title: '整体流程' }, 
          ]
        },
        {
          title: '网格生成结果对比',
          description: ' ',
          images: [
            { src: '/image/Electronic/八叉树生长.png', alt: '用户输入', title: '不平衡八叉树与平衡八叉树' }, 
            { src: '/image/Electronic/八叉树最终四面体区域.png', alt: '用户输入', title: '最终四面体网格及区域' }, 
            { src: '/image/Electronic/八叉树与Sentaurus结果对比.png', alt: '用户输入', title: '与Sentaurus结果对比' }, 
            
          ]
        }
      ]
    },

   
    
    ];
  }, [t]);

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
            <h1 className="text-4xl font-bold text-slate-900">{t('solutionPages.electronics.title')}</h1>
          </div>
          <p className="text-xl text-slate-600 max-w-5xl">
            {t('solutionPages.electronics.description')}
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

        {/* 技术特点 */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-gradient-to-br from-tiger-50 to-white rounded-2xl p-8 border border-slate-200"
        >
          <h2 className="text-3xl font-bold text-slate-900 mb-6">{t('solutionPages.electronics.technicalFeaturesTitle')}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {(() => {
              const features = t('solutionPages.electronics.features');
              if (!Array.isArray(features)) return null;
              return features.map((feature: any, index: number) => (
                <div key={index} className="bg-white p-6 rounded-lg shadow-sm">
                  <div className="w-12 h-12 bg-tiger-100 rounded-lg flex items-center justify-center mb-4">
                    <Zap className="h-6 w-6 text-tiger-600" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-slate-600 text-sm">
                    {feature.desc}
                  </p>
                </div>
              ));
            })()}
          </div>
        </MotionDiv>
      </div>
    </div>
  );
};

export default Electronics;
