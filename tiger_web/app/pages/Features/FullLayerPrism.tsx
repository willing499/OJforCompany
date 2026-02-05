import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Zap, Trophy, Workflow } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

const FullLayerPrism: React.FC = () => {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>('method');

  // 页内导航配置
  const sections = [
    { id: 'method', title: t('featurePages.sections.method') },
    { id: 'advantages', title: t('featurePages.sections.advantages') },
    { id: 'applications', title: t('featurePages.sections.comparison') }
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
                全层三棱柱网格
              </span>
              <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                全层三棱柱网格生成技术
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
                  <h3 className="text-2xl font-bold text-tiger-900">刚性映射法</h3>
                  <p className="text-lg text-slate-600 leading-relaxed">
                  附面层网格为强各向异性网格，金字塔单元质量较低，其侧面也质量较低，对四面体程序要求高；传统前沿层进法中金字塔网格的质量难以控制，其涉及到退层等问题；

                  </p>
                  
                  
                </div>
                
                {/* Placeholder for Workflow Image/Diagram */}
                <div className="space-y-4">
                      <div className="p-5 bg-white rounded-2xl border border-tiger-100 shadow-sm">
                        <h4 className="text-lg font-bold text-tiger-700 mb-2">关键技术一</h4>
                        <p className="text-base text-slate-600">复杂角点处高质量法向的计算</p>
                      </div>
                      <div className="p-5 bg-white rounded-2xl border border-tiger-100 shadow-sm">
                        <h4 className="text-lg font-bold text-tiger-700 mb-2">关键技术二</h4>
                        <p className="text-base text-slate-600">基于线性规划模型的推进步长计算</p>
                      </div>
                </div>
              </div>
              <br />
              <div className="relative rounded-3xl overflow-hidden group">
                 <img 
                  src= '/image/BoundaryLayer/全层边界层.png' 
                  alt="Case Study" 
                  className="w-full max-h-[460px] object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent flex flex-col justify-end p-8">
                  <p className="text-white font-bold text-xl mb-2">由基于刚性映射的方法生成的二维边界层网格                  </p>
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
              <h2 className="text-3xl font-bold text-slate-900">技术优势</h2>
            </div>

            <div className="space-y-6">
              {([
                { t: "全三棱柱附面层质量保证", d: "基于刚性映射能量函数优化，确保附面层采用全三棱柱（六面体）单元配置，不引入四棱锥过渡单元，提升边界层网格一致性与求解稳定性。" },
                { t: "工程级生成效率", d: "结合多重性能优化技术，在典型外形条件下可实现千万级附面层网格生成时间不超过 30 分钟，满足工程应用对效率与交付节奏的约束。" },
                { t: "复杂角点自动倒圆角能力", d: "支持复杂几何角点的自动倒圆角处理，无需用户额外干预，降低建模门槛并提升网格生成的鲁棒性与一致性。" },
                { t: "端到端自动化的粘性混合网格流程", d: "以分块结构物面网格为输入，结合远场网格自动生成，可形成一套“结构占优”的粘性计算混合网格自动生成流程，适用于复杂外形的批量化、工程化应用。" }
              ]).map((adv, i) => (
                <div 
                  key={i} 
                  className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-start gap-6"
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

          {/* Section 3: Applications */}
          <section id="applications" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">应用案例</h2>
            </div>
            
            <div className="bg-slate-50 rounded-3xl p-8 lg:p-12 border border-slate-100">
              <p className="text-lg text-slate-600 leading-relaxed mb-6">
                全层三棱柱网格生成技术已广泛应用于航空航天、船舶工程、流体力学仿真等多个领域，为复杂几何体的高精度数值仿真提供了可靠的网格基础。
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="p-6 bg-white rounded-xl border border-slate-200">
                  <h4 className="text-xl font-bold text-slate-900 mb-3">航空航天</h4>
                  <p className="text-slate-600">飞机、火箭等复杂外形的附面层网格生成</p>
                </div>
                <div className="p-6 bg-white rounded-xl border border-slate-200">
                  <h4 className="text-xl font-bold text-slate-900 mb-3">船舶工程</h4>
                  <p className="text-slate-600">船体表面的附面层网格划分</p>
                </div>
                <div className="p-6 bg-white rounded-xl border border-slate-200">
                  <h4 className="text-xl font-bold text-slate-900 mb-3">流体力学</h4>
                  <p className="text-slate-600">复杂流场中的附面层数值仿真</p>
                </div>
                <div className="p-6 bg-white rounded-xl border border-slate-200">
                  <h4 className="text-xl font-bold text-slate-900 mb-3">工程应用</h4>
                  <p className="text-slate-600">各类工程中的附面层网格需求</p>
                </div>
              </div>
            </div>


            <section id="faxiang" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">多法向技术方案应用效果</h2>
            </div>

            <div className="space-y-8">
              {/* 图片数据 - 支持单图或双图布局 */}
              {[
                // 双图 - 一行两个
                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/全层TiGER.png', alt: '案例1', title: 'TiGER' },
                    { src: '/image/BoundaryLayer/全层Pointwise.png', alt: '案例2', title: 'Pointwise' }
                  ]
                },
                
                // 单图 - 一行一个
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/全层包围盒.png', 
                  alt: '案例3', 
                  title: '简单包围盒模型' 
                },
                { 
                    type: 'single', 
                    src: '/image/BoundaryLayer/全层插值优化.png', 
                    alt: '案例3', 
                    title: '三棱柱网格插值优化算法' 
                },
                { 
                    type: 'single', 
                    src: '/image/BoundaryLayer/全层airfoil.png', 
                    alt: '案例3', 
                    title: '30P-30N airfoil' 
                  },
                
              ].map((item, index) => {
                if (item.type === 'single') {
                  // 单图布局 - 一行一个
                  return (
                    <div key={index} className="flex flex-col items-center">
                      <div className="w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200">
                        <img
                          src={item.src}
                          alt={item.alt}
                          className="w-full h-auto object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const placeholder = target.parentElement;
                            if (placeholder) {
                              placeholder.innerHTML = '<div class="w-full h-64 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">图片加载失败</div>';
                            }
                          }}
                        />
                      </div>
                      <p className="mt-4 text-center font-semibold text-slate-700">{item.title}</p>
                    </div>
                  );
                } else {
                  // 双图布局 - 一行两个
                  return (
                    <div key={index} className="grid md:grid-cols-2 gap-6">
                      {item.images?.map((img, imgIndex) => (
                        <div key={imgIndex} className="flex flex-col items-center">
                          <div className="w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200">
                            <img
                              src={img.src}
                              alt={img.alt}
                              className="w-full h-auto object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const placeholder = target.parentElement;
                                if (placeholder) {
                                  placeholder.innerHTML = '<div class="w-full h-64 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">图片加载失败</div>';
                                }
                              }}
                            />
                          </div>
                          <p className="mt-4 text-center font-semibold text-slate-700">{img.title}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
              })}
            </div>
          </section>

              

          </section>

        </div>
      </div>
    </div>
  );
};

export default FullLayerPrism;

