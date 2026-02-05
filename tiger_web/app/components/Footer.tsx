import React from 'react';
import { Grid, Github, Linkedin, Twitter } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Footer: React.FC = () => {
  const { t } = useLanguage();
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center mb-4">
              <Grid className="h-8 w-8 text-tiger-500 mr-2" />
              <span className="text-2xl font-bold text-white">TiGER</span>
            </div>
            <p className="text-slate-400 max-w-sm mb-6">
              {t('footer.tagline')}<br/>
              {t('footer.tagline2')}
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-white transition-colors">
                <Github size={20} />
              </a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors">
                <Linkedin size={20} />
              </a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors">
                <Twitter size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">{t('footer.products')}</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-tiger-400 transition-colors">{t('footer.productItems.mesh')}</a></li>
              <li><a href="#" className="hover:text-tiger-400 transition-colors">{t('footer.productItems.cloud')}</a></li>
              <li><a href="#" className="hover:text-tiger-400 transition-colors">{t('footer.productItems.updates')}</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">{t('footer.support')}</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-tiger-400 transition-colors">{t('footer.supportItems.docs')}</a></li>
              <li><a href="#" className="hover:text-tiger-400 transition-colors">{t('footer.supportItems.videos')}</a></li>
              <li><a href="#" className="hover:text-tiger-400 transition-colors">{t('footer.supportItems.forum')}</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm">
          <p>{t('footer.copyright')}</p>
          <p>{t('footer.icp')}</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white">{t('footer.privacy')}</a>
            <a href="#" className="hover:text-white">{t('footer.terms')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;