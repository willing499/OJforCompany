import React from 'react';
import { Package, GraduationCap, MapPin, Handshake, MonitorCog, Box } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Services: React.FC = () => {
  const { t } = useLanguage();
  
  const services = [
    {
      title: t('services.items.support.title'),
      enTitle: t('services.items.support.enTitle'),
      description: t('services.items.support.description'),
      icon: Package,
    },
    {
      title: t('services.items.training.title'),
      enTitle: t('services.items.training.enTitle'),
      description: t('services.items.training.description'),
      icon: GraduationCap,
    },
    {
      title: t('services.items.onSite.title'),
      enTitle: t('services.items.onSite.enTitle'),
      description: t('services.items.onSite.description'),
      icon: MapPin,
    },
    {
      title: t('services.items.custom.title'),
      enTitle: t('services.items.custom.enTitle'),
      description: t('services.items.custom.description'),
      icon: Handshake,
    },
    {
      title: t('services.items.development.title'),
      enTitle: t('services.items.development.enTitle'),
      description: t('services.items.development.description'),
      icon: MonitorCog,
    },
    {
      title: t('services.items.meshGeneration.title'),
      enTitle: t('services.items.meshGeneration.enTitle'),
      description: t('services.items.meshGeneration.description'),
      icon: Box,
    },
  ];
  return (
    <section id="services" className="py-24 bg-slate-50 relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center mb-16">
          <h2 className="text-base text-tiger-600 font-bold tracking-wide uppercase">{t('services.title')}</h2>
          <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t('services.subtitle')}
          </p>
          <p className="mt-4 max-w-2xl text-xl text-slate-500 mx-auto">
            {t('services.description')}
          </p>
        </div>

        {/* Grid Section */}
        <div className="grid md:grid-cols-2 gap-8">
          {services.map((service, index) => (
            <div 
              key={index}
              className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-tiger-200 transition-all duration-300 flex items-start group relative overflow-hidden"
            >
              {/* Decorative Background Element */}
              <div className="absolute right-0 top-0 w-32 h-32 bg-tiger-50 rounded-bl-full -mr-8 -mt-8 opacity-50 group-hover:scale-110 transition-transform duration-500"></div>

              {/* Icon */}
              <div className="mr-6 flex-shrink-0 relative z-10">
                <div className="p-3 bg-tiger-50 rounded-lg group-hover:bg-tiger-600 transition-colors duration-300">
                  <service.icon 
                    className="h-8 w-8 text-tiger-600 group-hover:text-white transition-colors duration-300" 
                    strokeWidth={1.5}
                  />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 relative z-10">
                <div className="w-10 h-1 bg-tiger-500 mb-3 group-hover:w-16 transition-all duration-300"></div>
                
                <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-tiger-700 transition-colors">
                  {service.title}
                </h3>
                <h4 className="text-xs font-bold text-tiger-600 uppercase tracking-wider mb-3 opacity-80">
                  {service.enTitle}
                </h4>
                
                <p className="text-slate-600 text-sm leading-relaxed">
                  {service.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;