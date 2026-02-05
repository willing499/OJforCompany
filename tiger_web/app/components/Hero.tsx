import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';

// Fix for TypeScript errors: 'initial', 'animate', 'transition' not existing on motion.div types
// This casts the motion.div component to any to bypass the type check for these props.
const MotionDiv = motion.div as any;

const Hero: React.FC = () => {
  const { t } = useLanguage();
  return (
    <section id="hero" className="relative bg-white overflow-hidden min-h-screen flex items-center pt-20 lg:pt-0">
      {/* Background Gradient */}
      {/* <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-tiger-50/50"></div> */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(
              to bottom right,
              #F8FAFC 0%,
              #FFFFFF 30%,
              #F1F4F9 60%,
              #F1F4F9 100%
            )
          `
        }}
      />



      {/* Decorative background shapes */}
      <div className="absolute top-0 right-0 -mt-20 -mr-20 w-[600px] h-[600px] rounded-full bg-tiger-100/30 blur-3xl"></div>
      <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-[500px] h-[500px] rounded-full bg-blue-50/50 blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side Content */}
          <MotionDiv 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            
            <img src="/image/TiGER.png" alt="TiGER" className="w-1/2 h-1/2" />
            <br/>
            {/* <span className="text-tiger-600">TiGER</span><br/> */}
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6 tracking-tight whitespace-pre-line">
              {t('hero.title')}
            </h1>
            <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl leading-relaxed">
              {t('hero.description')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <a href="#contact" className="inline-flex justify-center items-center px-8 py-4 bg-tiger-600 text-white rounded-lg font-bold text-lg hover:bg-tiger-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
                {t('hero.consult')}
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
              <a href="/UserGuide/index.html" target="_blank" rel="noopener noreferrer" className="inline-flex justify-center items-center px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-lg font-semibold text-lg hover:bg-slate-50 hover:text-tiger-600 transition-colors shadow-sm">
                {t('hero.learnMore')}
              </a>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 text-slate-600 text-sm font-medium">
              <div className="flex items-center">
                <CheckCircle2 className="h-5 w-5 text-tiger-500 mr-2" />
                <span>{t('hero.features.topology')}</span>
              </div>
              <div className="flex items-center">
                <CheckCircle2 className="h-5 w-5 text-tiger-500 mr-2" />
                <span>{t('hero.features.speed')}</span>
              </div>
              <div className="flex items-center">
                <CheckCircle2 className="h-5 w-5 text-tiger-500 mr-2" />
                <span>{t('hero.features.boundary')}</span>
              </div>
            </div>
          </MotionDiv>

          {/* Right Side - TiGER Interpretation */}
          <MotionDiv 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hidden lg:flex flex-col justify-center relative min-h-[600px] w-full rounded-2xl overflow-hidden"
           
          >
            {/* Background Image */}
            <div className="absolute inset-0 opacity-30">
              <img 
                src="/image/bg3.png" 
                alt="Background" 
                className="w-full h-full object-contain"
              />
            </div>
            
            {/* Text Overlay - Trustworthy intelligent GriddER */}
            <div className="relative z-10 flex flex-col items-end justify-center h-full p-8">
              <div className="text-right">
                <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-4 tracking-tight leading-tight">
                  <span className="block">Trustworthy</span>
                  <span className="block">intelligent</span>
                  <span className="block text-[#245DB4]">GriddER</span>
                </h2>
              </div>
            </div>
          </MotionDiv>
        </div>
      </div>
    </section>
  );
};

const AcrosticItem = ({ letter, word, delay, italic }: { letter: string, word: string, delay: number, italic?: boolean }) => (
  <MotionDiv 
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="flex items-baseline mb-3"
  >
    <span className={`text-6xl md:text-7xl font-bold text-tiger-600 w-20 md:w-24 leading-none select-none drop-shadow-sm flex justify-center ${italic ? 'font-serif italic' : ''}`}>
      {letter}
    </span>
    <span className="text-4xl md:text-5xl font-semibold text-slate-800 tracking-tight">
      {word}
    </span>
  </MotionDiv>
);

export default Hero;