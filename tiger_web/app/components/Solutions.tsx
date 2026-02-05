import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlignHorizontalJustifyEnd } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const MotionDiv = motion.div as any;

const Solutions: React.FC = () => {
  const { t } = useLanguage();
  
  const applications = [
    { name: t('solutions.applications.aerospace'), image: '/image/航空.png' ,route: '/solutions/aerospace'},
    { name: t('solutions.applications.turbomachinery'), image: '/image/Turbomachinery/发动机燃烧室2.png',route: '/solutions/turbomachinery'},
    { name: t('solutions.applications.ships'), image: '/image/Ships/船舶KCS标模.png', route: '/solutions/ships' },
    { name: t('solutions.applications.general'), image:  '/image/Structural/struct.png' ,route: '/solutions/general'},
    { name: t('solutions.applications.electronics'), image: '/image/1电磁.png' ,route: '/solutions/electronics'},
    { name: t('solutions.applications.structural'), image: '/image/Structural/三峡4.png', route: '/solutions/structural' },
    { name: t('solutions.applications.biomechanics'),image: '/image/Biomechanics/heart2.png', route: '/solutions/biomechanics' },
    
  ];

  return (
    <section id="solutions" className="py-24 bg-white scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center mb-16">
          <div className="w-12 h-1.5 bg-tiger-600 mb-6"></div>
          <h2 className="text-5xl font-bold text-tiger-900 mb-8">{t('solutions.title')}</h2>
          <div className="max-w-4xl text-center space-y-4">
            <p className="text-slate-500 text-lg leading-relaxed">
              {t('solutions.description1')}
            </p>
            <p className="text-slate-500 text-lg">
              {t('solutions.description2')} <a href="#features" className="text-tiger-500 font-semibold hover:underline">{t('solutions.description2Link')}</a>。
            </p>
          </div>
        </div>

        {/* 3x3 Grid of Application Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {applications.map((item, idx) => {
            const CardContent = (
              <>
                {/* Background Image */}
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Overlay with subtle blue tint as per reference */}
                <div className="absolute inset-0 bg-tiger-900/40 group-hover:bg-tiger-900/50 transition-colors duration-300"></div>

                {/* Centered Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  {/* Red Accent Bar */}
                  <div className="w-8 h-1 bg-red-500 mb-4 transform group-hover:scale-x-125 transition-transform"></div>
                  
                  <h3 className="text-2xl md:text-3xl font-bold text-white tracking-wide">
                    {item.name}
                  </h3>

                </div>
                
                {/* Bottom detail line (subtle interaction) */}
                <div className="absolute bottom-0 left-0 w-full h-1 bg-tiger-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
              </>
            );

            return (
              <MotionDiv
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                viewport={{ once: true }}
                className="relative aspect-square md:aspect-[4/3] overflow-hidden group cursor-pointer"
              >
                {item.route ? (
                  <Link to={item.route} className="block w-full h-full">
                    {CardContent}
                  </Link>
                ) : (
                  CardContent
                )}
              </MotionDiv>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Solutions;
