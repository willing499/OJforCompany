import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, Zap, Trophy, Workflow } from 'lucide-react';
import { getProducts } from '../../components/Features';
import { useLanguage } from '../../contexts/LanguageContext';

const AdvancingFront: React.FC = () => {
  const { t } = useLanguage();
  const id = 'TetrahedralMesh';
  const products = getProducts(t);
  const product = products.find(p => p.id === id);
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
              <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                {t('featurePages.tetrahedralMesh.title')}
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
              <h2 className="text-3xl font-bold text-slate-900">{t('featurePages.sections.method')}</h2>
            </div>
            
            <div className="bg-slate-50 rounded-3xl p-8 lg:p-12 border border-slate-100">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h3 className="text-2xl font-bold text-tiger-900">{t('featurePages.tetrahedralMesh.methodTitle')}</h3>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    {t('featurePages.tetrahedralMesh.methodDesc')}
                  </p>
                </div>
                
                {/* Placeholder for Workflow Image/Diagram */}
                <div className="space-y-4">
                      <div className="p-5 bg-white rounded-2xl border border-tiger-100 shadow-sm">
                        <h4 className="text-lg font-bold text-tiger-700 mb-2">{t('featurePages.tetrahedralMesh.conformalRecovery')}</h4>
                        <p className="text-base text-slate-600">{t('featurePages.tetrahedralMesh.conformalRecoveryDesc')}</p>
                      </div>
                      <div className="p-5 bg-white rounded-2xl border border-tiger-100 shadow-sm">
                        <h4 className="text-lg font-bold text-tiger-700 mb-2">{t('featurePages.tetrahedralMesh.constraintRecovery')}</h4>
                        <p className="text-base text-slate-600">{t('featurePages.tetrahedralMesh.constraintRecoveryDesc')}</p>
                      </div>
                </div>
              </div>
              <br />
              <div className="relative rounded-3xl overflow-hidden group">
                 <img 
                  src= '/image/BoundaryLayer/四面体生成.png' 
                  alt="Case Study" 
                  className="w-full max-h-[460px] object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent flex flex-col justify-end p-8">
                  <p className="text-white font-bold text-xl mb-2">{t('featurePages.tetrahedralMesh.workflowTitle')}</p>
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
              <h2 className="text-3xl font-bold text-slate-900">{t('featurePages.sections.advantages')}</h2>
            </div>

            <div className="space-y-6">
              {(() => {
                const advantages = t('featurePages.tetrahedralMesh.advantages');
                if (!Array.isArray(advantages)) return null;
                return advantages.map((adv: any, i: number) => (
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
                    <h4 className="text-xl font-bold text-slate-900 mb-3 hover:text-tiger-600 transition-colors">{adv.title}</h4>
                    <p className="text-slate-500 leading-relaxed">{adv.desc}</p>
                  </div>
                </div>
                ));
              })()}
            </div>
          </section>

          {/* Section 4: Typical Examples */}
          <section id="comparison" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">{t('featurePages.tetrahedralMesh.comparisonTitle')}</h2>
            </div>

            <div className="space-y-8">
              {/* 图片数据 - 一行一张图 */}
              {(() => {
                const imageTitles = t('featurePages.tetrahedralMesh.imageTitles');
                const images = [
                  { src: '/image/BoundaryLayer/四面体飞机.png', alt: '案例1', key: 'shuttle' },
                  { src: '/image/BoundaryLayer/四面体F16.png', alt: '案例1', key: 'f16' },
                  { src: '/image/BoundaryLayer/四面体伦敦塔桥.png', alt: '案例1', key: 'towerBridge' },
                  { src: '/image/BoundaryLayer/四面体挂载.png', alt: '案例1', key: 'mounted' },
                  { src: '/image/BoundaryLayer/四面体生物.png', alt: '案例1', key: 'biomechanics' },
                  { src: '/image/BoundaryLayer/四面体电子器件1.png', alt: '案例1', key: 'electronics1' },
                  { src: '/image/BoundaryLayer/四面体电子器件2.png', alt: '案例1', key: 'electronics2' },
                ];
                return images.map((img, index) => (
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
                  <p className="text-2xl mt-4 text-center font-semibold text-slate-700">{imageTitles && imageTitles[img.key] ? imageTitles[img.key] : ' '}</p>
                </div>
                ));
              })()}
            </div>
          </section>



          {/* Section 5: Method Used */}
          <section id="ys1" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Workflow size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">{t('featurePages.tetrahedralMesh.robustnessTitle')}</h2>
            </div>
            
            <div className="bg-slate-50 rounded-3xl p-8 lg:p-12 border border-slate-100">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <p className="text-lg text-slate-600 leading-relaxed whitespace-pre-line">
                    {t('featurePages.tetrahedralMesh.robustnessDesc')}
                  </p>
                </div>
              </div>
              <br />
              <div>
                 <img 
                  src= '/image/BoundaryLayer/ys1.png' 
                  alt="Case Study" 
                  className="w-full max-h-[460px] object-cover aspect-video group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>

          </section>


          {/* Section 4: Images Gallery */}
          <section id="ys3" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">{t('featurePages.tetrahedralMesh.parallelTitle')}</h2>
             
            </div>

            <div className="space-y-8">
              {/* 图片数据 - 一行一张图 */}
              {[
                { src: '/image/BoundaryLayer/ys3.png', alt: '案例1', title: ' ' },
                
                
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
                  <p className="text-2xl mt-4 text-center font-semibold text-slate-700">{img.title}</p>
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

