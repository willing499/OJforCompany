import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Solutions from '../../components/Solutions';
import { useLanguage } from '../../contexts/LanguageContext';

const SolutionsPage: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="pt-20">
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link 
            to="/" 
            className="inline-flex items-center text-tiger-600 hover:text-tiger-700 font-medium"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('common.backToHome')}
          </Link>
        </div>
      </div>
      <Solutions />
    </div>
  );
};

export default SolutionsPage;

