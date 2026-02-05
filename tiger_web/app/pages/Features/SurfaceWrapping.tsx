import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, Zap, Trophy, Workflow } from 'lucide-react';
import ProtectedImage from '../../components/ProtectedImage';
import { useLanguage } from '../../contexts/LanguageContext';

const AdvancingFront: React.FC = () => {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>('method');

  // 页内导航配置
  const sections = [
    { id: 'method', title: t('featurePages.sections.method') },
    { id: 'advantages', title: t('featurePages.sections.advantages') },
    { id: 'comparison', title: t('featurePages.sections.comparison') },
   
  ];

  // 监听滚动，更新活动区域
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = document.getElementById(sections[i].id);
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(sections[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 平滑滚动到指定区域
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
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

  return (
    <div className="pt-32 pb-24 bg-white min-h-screen">
      {/* 页内导航 - 右侧悬浮 */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-40 hidden lg:block">
        <nav className="bg-white rounded-xl shadow-2xl border border-slate-200 p-5 min-w-[200px]">
          <div className="mb-3 pb-3 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">{t('common.quickNav')}</h3>
          </div>
          <div className="space-y-1.5">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={`block w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === section.id
                    ? 'bg-tiger-600 text-white shadow-md transform scale-105'
                    : 'text-slate-600 hover:bg-tiger-50 hover:text-tiger-600'
                }`}
              >
                {section.title}
              </button>
            ))}
          </div>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Header */}
        <div className="mb-12">
          <Link to="/#features" className="inline-flex items-center text-tiger-600 font-medium mb-6 hover:translate-x-[-4px] transition-transform">
            <ArrowLeft size={16} className="mr-2" /> {t('common.backToProducts')}
          </Link>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="inline-block px-3 py-1 bg-tiger-100 text-tiger-700 text-sm font-bold rounded-full mb-4">
              贴体包面网格生成
              </span>
              <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
              贴体包面网格生成
              </h1>
            </div>
          </div>
        </div>

        <div className="space-y-24">
          {/* Section 1: Method Used */}
          <section id="method" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Workflow size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">所用方法</h2>
            </div>
            
            <div className="bg-slate-50 rounded-3xl p-8 lg:p-12 border border-slate-100">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h3 className="text-2xl font-bold text-tiger-900">映射法+AFT</h3>
                  <p className="text-lg text-slate-600 leading-relaxed">
                  TiGER的CAD曲面网格生成模块基于前沿推进法，支持任意参数曲面及其组合模型的自动网格生成。
 
                  </p>
                </div>
                
                {/* Placeholder for Workflow Image/Diagram */}
                <div className="space-y-4">
                      <div className="p-5 bg-white rounded-2xl border border-tiger-100 shadow-sm">
                        <h4 className="text-lg font-bold text-tiger-700 mb-2">直接法</h4>
                        <p className="text-base text-slate-600">存在鲁棒性、计算效率等瓶颈。</p>
                      </div>
                      <div className="p-5 bg-white rounded-2xl border border-tiger-100 shadow-sm">
                        <h4 className="text-lg font-bold text-tiger-700 mb-2">间接法</h4>
                        <p className="text-base text-slate-600">需处理映射畸变（数学工具：黎曼度量）</p>
                      </div>
                </div>
              </div>
              <br />
              <div className="relative rounded-3xl overflow-hidden group">
                 <ProtectedImage 
                  src= '/image/BoundaryLayer/表面mesh.png' 
                  alt="Case Study" 
                  className="w-full max-h-[460px] object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent flex flex-col justify-end p-8">
                  <p className="text-white font-bold text-xl mb-2">表面网格自动生成：映射法+AFT</p>
                </div>
              </div>
            </div>

          </section>

          {/* Section 2: Advantages */}
          <section id="advantages" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Zap size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">优势特性</h2>
            </div>

            <div className="space-y-6">
              {([
                { id: 'faxiang', t: "前沿推进驱动的高质量单元生成", d: "基于前沿推进（Advancing Front）思想，在单元生成过程中保持良好的局部拓扑与几何一致性，单元局部形态优、质量稳定，适用于复杂曲面与高曲率区域。" },
                { t: "直接法与间接法融合的高可靠算法框架", d: "将直接法与间接法有机结合，在保证生成效率的同时显著提升算法鲁棒性，能够稳定应对复杂几何、退化边界及局部不良曲率等工程场景。" },
                { t: "领先的时间性能与工程效率", d: "对算法流程进行全面效率优化，整体生成效率优于主流商用软件约 2 倍，最高生成速度可达 10 万单元/秒，满足高强度工程网格生成需求。" },
                { id: 'times', t: "线程安全的并行实现", d: "算法实现具备完整线程安全机制，在多核机器上支持并行表面网格生成，性能可随核数成倍提升，充分发挥现代硬件算力。" },
                { t: "超大规模网格的稳定生成能力", d: "在单机环境下可稳定生成数千万级表面单元，随着规模增大生成效率不掉速，适用于大型复杂模型和批量化工程计算。" },
                { t: "几何与网格算法的清晰解耦设计", d: "实现几何处理与网格生成算法的合理分离，同一套网格算法可无缝适配多种几何内核，包括 OCC / ACIS / Parasolid / STL 以及自主轻量几何内核，具备良好的可扩展性与工程兼容性。" },
                { t: "尺寸场与网格生成的独立建模机制", d: "尺寸控制与网格生成逻辑解耦，支持用户自定义、曲率自适应、边界驱动等多种单元分布方式，可实现单元疏密分布的连续、光滑、可控调节。" },
                { t: "多类型曲线离散策略支持", d: "内置多种曲线离散算法类型（对标 Pointwise），满足不同工程场景下对精度、效率及局部控制能力的多样化需求。" },
                { t: "粘性边界各向异性网格能力", d: "内嵌 AFLR 内核，支持粘性边界层区域的各向异性单元生成，为高精度流动计算提供可靠的网格基础。" }
        
              ]).map((adv, i) => (
                <div 
                  key={i} 
                  className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-start gap-6 cursor-pointer"
                  onClick={() => {
                    const element = document.getElementById(adv.id);
                    if (element) {
                      const offset = 100;
                      const elementPosition = element.getBoundingClientRect().top;
                      const offsetPosition = elementPosition + window.pageYOffset - offset;
                      window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                      });
                    }
                  }}
                >
                  <div className="w-12 h-12 bg-tiger-50 rounded-full flex items-center justify-center text-tiger-600 font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-xl font-bold text-slate-900 mb-3 hover:text-tiger-600 transition-colors">{adv.t}</h4>
                    <p className="text-slate-500 leading-relaxed">{adv.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

         

          {/* Section 4: Images Gallery */}
          <section id="comparison" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">典型案例</h2>
            </div>

            <div className="space-y-8">
              {/* 图片数据 - 一行一张图 */}
              {[
                { src: '/image/BoundaryLayer/曲面F16战斗机.png', alt: '案例1', title: 'F16战斗机模型几何自适应曲面网格' },
                { src: '/image/BoundaryLayer/表面伦敦桥.png', alt: '案例2', title: '伦敦塔桥模型几何自适应曲面网格（面片数：3 018；单元数：1 375 132）运行时间（AMD Ryzen 5 3600六核处理器）：串行32.61秒；并行4.55秒（12线程）' },
                { src: '/image/BoundaryLayer/曲面电子封装.png', alt: '案例1', title: '电子封装系统跨尺寸几何自适应曲面网格（面片数：13 159；单元数：1 622 506）运行时间（AMD Ryzen 5 3600六核处理器）：串行47.53秒；并行6.94秒（12线程）' },
                { src: '/image/BoundaryLayer/曲面各向异性.png', alt: '案例1', title: '带各向异性边界层的F6飞机模曲面网格生成效果对比（左：TiGER；右：某商软）' },
                { src: '/image/BoundaryLayer/曲面虚拓扑.png', alt: '案例1', title: '基于虚拓扑的自动曲面网格生成（左：含几何错误的曲面模型；右：网格生成结果）' },
                { src: '/image/BoundaryLayer/表面优势.png', alt: '案例3 TiGER', title: '全面优化算法效率，时间性能优于商软，最高速度可达10万单元/秒；单机可实现数千万单元生成，大网格生成效率不掉速。' },
                
              ].map((img, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200">
                    <ProtectedImage
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                  <p className="mt-4 text-center font-semibold text-slate-700">{img.title}</p>
                </div>
              ))}
            </div>
          </section>


        </div>
      </div>
    </div>
  );
};

export default AdvancingFront;

