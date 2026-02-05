
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, Zap, Trophy, Workflow } from 'lucide-react';
import { getProducts } from '../../components/Features';
import { useLanguage } from '../../contexts/LanguageContext';

const ProductDetail: React.FC = () => {
  const { t } = useLanguage();
  // 使用固定的 id，因为路由是固定的 Features/BoundaryLayer
  const id = 'BoundaryLayer';
  const products = getProducts(t);
  const product = products.find(p => p.id === id);
  const [activeSection, setActiveSection] = useState<string>('method');

  // 页内导航配置
  const sections = [
    { id: 'method', title: t('featurePages.sections.method') },
    { id: 'advantages', title: t('featurePages.sections.advantages') },
    { id: 'faxiang', title: t('featurePages.sections.faxiang') },
    { id: 'times', title: t('featurePages.sections.times') }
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

  if (!product) {
    return (
      <div className="pt-32 text-center min-h-screen">
        <h1 className="text-2xl font-bold">{t('common.productNotFound')}</h1>
        <Link to="/" className="text-tiger-600 underline">{t('common.backToHome')}</Link>
      </div>
    );
  }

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
                {product.title}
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
                  <h3 className="text-2xl font-bold text-tiger-900">{t('featurePages.boundaryLayer.methodTitle')}</h3>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    {t('featurePages.boundaryLayer.methodDesc')}
                  </p>
                  
                  
                </div>
                
                {/* Placeholder for Workflow Image/Diagram */}
                <div className="space-y-4">
                      <div className="p-5 bg-white rounded-2xl border border-tiger-100 shadow-sm">
                        <h4 className="text-lg font-bold text-tiger-700 mb-2">{t('featurePages.boundaryLayer.keyTech1')}</h4>
                        <p className="text-base text-slate-600">{t('featurePages.boundaryLayer.keyTech1Desc')}</p>
                      </div>
                      <div className="p-5 bg-white rounded-2xl border border-tiger-100 shadow-sm">
                        <h4 className="text-lg font-bold text-tiger-700 mb-2">{t('featurePages.boundaryLayer.keyTech2')}</h4>
                        <p className="text-base text-slate-600">{t('featurePages.boundaryLayer.keyTech2Desc')}</p>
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
                  <p className="text-white font-bold text-xl mb-2">{t('featurePages.boundaryLayer.workflowTitle')}</p>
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
                const advantages = t('featurePages.boundaryLayer.advantages');
                if (!Array.isArray(advantages) || advantages.length < 6) return null;
                return [
                  { id: 'faxiang', ...advantages[0] },
                  { id: 'jiaodian', ...advantages[1] },
                  { ...advantages[2] },
                  { id: 'times', ...advantages[3] },
                  { ...advantages[4] },
                  { ...advantages[5] }
                ].map((adv: any, i: number) => (
                <div 
                  key={i} 
                  className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-start gap-6 cursor-pointer"
                  onClick={() => {
                    if (adv.id) {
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





        

          {/* Section 3: Images Gallery */}
          <section id="faxiang" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">{t('featurePages.sections.faxiang')}</h2>
            </div>

            <div className="space-y-8">
              {/* 图片数据 - 支持单图或双图布局 */}
              {[
                // 双图 - 一行两个
                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/附面层NACA2412翼型的法向配置.png', alt: '案例1', title: t('featurePages.boundaryLayer.imageTitles.naca2412') },
                    { src: '/image/BoundaryLayer/附面层翼尖处网格.png', alt: '案例2', title: t('featurePages.boundaryLayer.imageTitles.wingtip') }
                  ]
                },
                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/附面层几何模型.png', alt: '案例1', title: t('featurePages.boundaryLayer.imageTitles.geometry') },
                    { src: '/image/BoundaryLayer/附面层法向配置.png', alt: '案例3', title: t('featurePages.boundaryLayer.imageTitles.normalConfig') }
                  ]
                },
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/附面层结果.png', 
                  alt: '案例3', 
                  title: t('featurePages.boundaryLayer.imageTitles.result')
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
                      <p className="text-2xl mt-4 text-center font-semibold text-slate-700">{item.title}</p>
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
                          <p className="text-2xl mt-4 text-center font-semibold text-slate-700">{img.title}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
              })}
            </div>
          </section>


         {/* Section 3: Images Gallery */}
          <section id="times" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-tiger-50 rounded-lg text-tiger-600">
                <Trophy size={24} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">典型案例</h2>
            </div>

            <div className="space-y-8">
              {/* 图片数据 - 支持单图或双图布局 */}
              {[
                 // 双图 - 一行两个
                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/附面层局部1.png', alt: '案例1', title: ' ' },
                    { src: '/image/BoundaryLayer/附面层局部2.png', alt: '案例2', title: ' ' }
                  ]
                },
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/附面层F16飞机模型.png', 
                  alt: '案例3', 
                  title: ' F16飞机模型附面层网格生成整体及局部效果 ' 
                },

                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/附面层1.png', alt: '案例1', title: ' ' },
                    { src: '/image/BoundaryLayer/附面层2.png', alt: '案例3', title: ' ' }
                  ]
                },
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/附面层涡轮转子叶栅.png', 
                  alt: '案例3', 
                  title: 'Rolls-Royce公司ACE涡轮转子叶栅标模计算网格' 
                },
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/附面层E3发动机.png', 
                  alt: '案例3', 
                  title: 'GE公司开发的E3发动机涡轮计算网格' 
                },
                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/附面层船舶1.png', alt: '案例1', title: 'KCS标模及其流体计算网格 ' },
                    { src: '/image/BoundaryLayer/附面层船舶2.png', alt: '案例3', title: 'KCS标模及其流体计算网格' }
                  ]
                },
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/附面层飞机整体.png', 
                  alt: '案例3', 
                  title: '   ' 
                },
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/附面层飞机局部.png', 
                  alt: '案例3', 
                  title: ' ' 
                },
                { 
                  type: 'double', 
                  images: [
                    { src: '/image/BoundaryLayer/附面层F6飞机标模1.png', alt: '案例1', title: 'KCS标模及其流体计算网格 ' },
                    { src: '/image/BoundaryLayer/附面层F6飞机标模2.png', alt: '案例3', title: 'KCS标模及其流体计算网格' }
                  ]
                },
                { 
                  type: 'single', 
                  src: '/image/BoundaryLayer/附面层轰6K飞机模型全层.png', 
                  alt: '案例3', 
                  title: '轰6K飞机模型全层附面层网格' 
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
                      <p className="text-2xl mt-4 text-center font-semibold text-slate-700">{item.title}</p>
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
                          <p className="text-2xl mt-4 text-center font-semibold text-slate-700">{img.title}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
              })}
            </div>
          </section>


          


        </div>

        
      </div>

      
    </div>
  );
};

export default ProductDetail;
