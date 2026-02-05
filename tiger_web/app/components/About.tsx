import React from 'react';
import { Lightbulb, Users, Shield, Building2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const About: React.FC = () => {
  const { t } = useLanguage();
  return (
    <section id="about" className="py-24 bg-white scroll-mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
            {t('about.title')}
          </h2>
          <p className="text-xl text-slate-500">
            {t('about.subtitle')}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left Column: Company Profile */}
          <div className="space-y-8">
            <h3 className="text-2xl font-bold text-slate-900 border-l-4 border-tiger-600 pl-4">
              {t('about.companyProfile')}
            </h3>
            
            <div className="space-y-6 text-lg text-slate-600 leading-relaxed text-justify">
              <p>
                {t('about.companyDesc1')}
              </p>
              <p>
                {t('about.companyDesc2')}
              </p>
              <p>
                {t('about.companyDesc3')}
              </p>
              <p>
                {t('about.companyDesc4')}
              </p>
            </div>

            {/* Feature Icons */}
            <div className="flex flex-wrap gap-8 pt-6">
              <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                <div className="bg-tiger-100 p-2 rounded-full">
                  <Lightbulb className="h-5 w-5 text-tiger-600" />
                </div>
                <span className="font-semibold text-slate-800">{t('about.features.innovation')}</span>
              </div>
              <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                <div className="bg-tiger-100 p-2 rounded-full">
                  <Users className="h-5 w-5 text-tiger-600" />
                </div>
                <span className="font-semibold text-slate-800">{t('about.features.collaboration')}</span>
              </div>
              <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                <div className="bg-tiger-100 p-2 rounded-full">
                  <Shield className="h-5 w-5 text-tiger-600" />
                </div>
                <span className="font-semibold text-slate-800">{t('about.features.quality')}</span>
              </div>
            </div>
          </div>
          
          {/* Right Column: Timeline Card */}
          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-slate-100 p-8 lg:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-tiger-50 rounded-full opacity-50"></div>
            
            <div className="flex flex-col items-center mb-10 relative z-10">
              <div className="bg-tiger-100 p-4 rounded-full mb-4">
                <Building2 className="h-8 w-8 text-tiger-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">{t('about.softwareTitle')}</h3>
            </div>

            <div className="relative pl-4">
              {/* Vertical Line */}
              <div className="absolute left-[27px] top-2 bottom-4 w-0.5 bg-slate-200"></div>

              <div className="space-y-10 relative z-10">
                {/* Timeline Item 1 */}
                <div className="flex items-start group">
                  <div className="flex-shrink-0 w-14 flex justify-center pt-1">
                    <div className="w-4 h-4 rounded-full bg-tiger-400 border-4 border-white shadow-sm ring-1 ring-slate-200 group-hover:scale-125 transition-transform duration-300"></div>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-900 mb-1">{t('hero.title').replace('\n', ' ')}</h4>
                    <p className="text-slate-600 text-sm">
                      {t('about.softwareDesc')}
                    </p>
                  </div>
                </div>


              </div>
            </div>
            
            {/* Bottom Tag */}
            <div className="mt-8 flex justify-end">
               <div className="inline-flex items-center space-x-2 bg-slate-100 px-4 py-2 rounded-full">
                  <div className="w-2 h-2 bg-tiger-600 rounded-full animate-pulse"></div>
                  <span className="text-xs font-bold text-slate-700">{t('about.timeline')}</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;

