
import React from 'react';
import { Grid, Layers, Box, Cpu, Network, Share2, MousePointer2, Zap, Layout, LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

// 产品配置类型
export interface Product {
  id: string;
  title: string;
  icon: LucideIcon;
  desc: string;
}

// 生成产品列表的函数，接受翻译函数作为参数
export const getProducts = (t: (key: string) => string): Product[] => {
  return [
    { id: 'ContinuousSurface', title: t('features.products.cadSurface.title'), icon: Share2, desc: t('features.products.cadSurface.desc') },
    { id: 'TetrahedralMesh', title: t('features.products.tetrahedral.title'), icon: Box, desc: t('features.products.tetrahedral.desc') },
    { id: 'SurfaceRemeshing', title: t('features.products.surfaceRemeshing.title'), icon: MousePointer2, desc: t('features.products.surfaceRemeshing.desc') },
    { id: 'BoundaryLayer', title: t('features.products.boundaryLayer.title'), icon: Network, desc: t('features.products.boundaryLayer.desc') },
    { id: 'SurfaceWrapping', title: t('features.products.surfaceWrapping.title'), icon: Layers, desc: t('features.products.surfaceWrapping.desc') },
    { id: 'DiscreteToolkit', title: t('features.products.discreteToolkit.title'), icon: Cpu, desc: t('features.products.discreteToolkit.desc') },
    { id: 'GeometryEngine', title: t('features.products.geometryEngine.title'), icon: Layout, desc: t('features.products.geometryEngine.desc') },
    { id: 'SizingControl', title: t('features.products.sizingControl.title'), icon: Layout, desc: t('features.products.sizingControl.desc') },
  ];
};

const Features: React.FC = () => {
  const { t } = useLanguage();
  // 可查看详情的产品ID列表
  const availableProducts = ['ContinuousSurface', 'TetrahedralMesh', 'BoundaryLayer', 'SurfaceRemeshing', 'SizingControl'];

  const products = getProducts(t);

  return (
    <section id="features" className="py-24 bg-slate-50 relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-base text-tiger-600 font-bold tracking-wide uppercase">{t('features.title')}</h2>
          <p className="mt-2 text-4xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {t('features.subtitle')}
          </p>
          <p className="mt-4 max-w-2xl text-xl text-slate-500 mx-auto">
            {t('features.description')}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {products.map((product) => {
            const isAvailable = availableProducts.includes(product.id);
            
            if (isAvailable) {
              // 可查看详情的产品 - 使用 Link
              return (
                <Link 
                  key={product.id} 
                  to={`/Features/${product.id}`}
                  className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-tiger-400 transition-all duration-300 group flex flex-col items-center text-center cursor-pointer"
                >
                  <div className="mb-6 p-4 bg-tiger-50 rounded-2xl text-tiger-600 group-hover:bg-tiger-600 group-hover:text-white transition-colors duration-300">
                    <product.icon size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{product.title}</h3>
                  <p className="text-slate-500 mb-6 flex-grow">{product.desc}</p>
                  <div className="flex items-center text-tiger-600 font-bold group-hover:translate-x-1 transition-transform">
                    {t('features.viewDetails')} <span className="ml-2">→</span>
                  </div>
                </Link>
              );
            } else {
              // 不可查看的产品 - 使用 div，显示"敬请期待"
              return (
                <div
                  key={product.id}
                  className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm opacity-75 flex flex-col items-center text-center cursor-not-allowed"
                >
                  <div className="mb-6 p-4 bg-slate-100 rounded-2xl text-slate-400">
                    <product.icon size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{product.title}</h3>
                  <p className="text-slate-500 mb-6 flex-grow">{product.desc}</p>
                  <div className="flex items-center text-slate-400 font-bold">
                    {t('features.comingSoon')}
                  </div>
                </div>
              );
            }
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
