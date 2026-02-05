import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, Zap, Trophy, Workflow } from 'lucide-react';
import { getProducts } from '../../components/Features';
import { useLanguage } from '../../contexts/LanguageContext';

const AdvancingFront: React.FC = () => {
  const { t } = useLanguage();
  const id = 'AdvancingFront';
  const products = getProducts(t);
  const product = products.find(p => p.id === id);
  const [activeSection, setActiveSection] = useState<string>('method');
  // 页内导航配置
  const sections = [
    { id: 'method', title: t('featurePages.sections.method') },
    { id: 'advantages', title: t('featurePages.sections.advantages') },
    { id: 'comparison', title: t('featurePages.sections.comparison') },
    { id: 'times', title: '时间性能与商业软件的对比' }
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
                前沿层进法
              </span>
              <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                前沿层进法 (Advancing Front Method)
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
                  <h3 className="text-2xl font-bold text-tiger-900">前沿层进法(Advancing Front Method)</h3>
                  <p className="text-lg text-slate-600 leading-relaxed">
                   TiGER 采用先进的前沿层进法 (Advancing Front Method)，重点在法向计算和步长计算中突破核心技术。通过该方案进一步实用化、工程化，确保复杂几何环境下的鲁棒性。 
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
                  src= '/image/BoundaryLayer/附面层流程图.png' 
                  alt="Case Study" 
                  className="w-full max-h-[460px] object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent flex flex-col justify-end p-8">
                  <p className="text-white font-bold text-xl mb-2">附面层网格生成算法工作流程图</p>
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
                { id: 'faxiang', t: "多策略法向计算算法", d: "大幅提升附面层网格的质量及生成算法的可靠性和效率" },
                { id: 'jiaodian',t: "完备的奇点多法向计算", d: "确保复杂角点处附面层网格充分增长，无死角捕捉" },
                { t: "自适应变步长技术", d: "有效避免相邻附面层全局相交，保持网格平滑过渡" },
                { id: 'times', t: "快速检测技术 (4倍 提升)", d: "相比主流商用软件，生成效率提升4倍以上" },
                { t: "过渡区域质量优化", d: "附面层与非结构网格过渡区域的网格尺寸控制和质量优化技术，全面提升过渡区网格分布与质量。" }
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

          {/* Section 3: Results Comparison */}
          <section id="comparison" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">典型案例</h2>
            </div>
            
            <div className="relative rounded-3xl overflow-hidden group">
                 <img 
                  src= '/image/BoundaryLayer/附面层F16网格.png' 
                  alt="Case Study" 
                  className="w-2/3 mx-auto h-2/3 object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent flex flex-col justify-end p-8">
                  <p className="text-white font-bold text-xl mb-2">典型案附面层网格F16</p>
                </div>
            </div>
            <br />
            <div className="relative rounded-3xl overflow-hidden group">
                 <img 
                  src= '/image/BoundaryLayer/附面层F16对比.png' 
                  alt="Case Study" 
                  className="w-2/3 mx-auto h-2/3 object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent flex flex-col justify-end p-8">
                  <p className="text-white font-bold text-xl mb-2">左图为TiGER,右图为商软Pointwise</p>
                </div>
            </div>
          </section>

          {/* Section 4: Images Gallery */}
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
                    { src: '/image/BoundaryLayer/附面层case1.png', alt: '案例1', title: 'case1 Naca2412' },
                    { src: '/image/BoundaryLayer/附面层case2.png', alt: '案例2', title: 'case2 尖角模型' }
                  ]
                },
                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/附面层case3我们.png', alt: '案例1', title: 'case3 TiGER' },
                    { src: '/image/BoundaryLayer/附面层case3Piontwise.png', alt: '案例3', title: 'case3 Pointwise' }
                  ]
                },
                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/附面层F16对比TiGER.png', alt: '案例1', title: 'F16 TiGER' },
                    { src: '/image/BoundaryLayer/附面层F16对比Pointwise.png', alt: '案例3', title: 'F16 Pointwise' }
                  ]
                },
                // 单图 - 一行一个
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/附面层case3.png', 
                  alt: '案例3', 
                  title: '案例3' 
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

          {/* Section 5: Method Used */}
          <section id="times" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Workflow size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">时间性能与商业软件的对比</h2>
            </div>
            
            <div className="bg-slate-50 rounded-3xl p-8 lg:p-12 border border-slate-100">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <p className="text-lg text-slate-600 leading-relaxed">
                  相比主流商业软件有4倍左右加速！<br />注：所有测试均在单机单核下进行
                  </p>
                </div>
              </div>
              <br />
              <div>
                 <img 
                  src= '/image/BoundaryLayer/附面层结果.png' 
                  alt="Case Study" 
                  className="w-full max-h-[460px] object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>

          </section>


             {/* Section 4: Images Gallery */}
          <section id="jiaodian" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">复杂角点法向问题困难</h2>
             
            </div>

            <div className="space-y-8">
              {/* 图片数据 - 一行一张图 */}
              {[
                { src: '/image/BoundaryLayer/附面层复杂角点.png', alt: '案例1', title: '复杂角点法向问题困难' },
                
                
              ].map((img, index) => (
                <div key={index} className="flex flex-col items-center">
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
          </section>


        </div>
      </div>
    </div>
  );
};

export default AdvancingFront;

