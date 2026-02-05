import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, ChevronRight, Globe } from 'lucide-react';
import { NavItem } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

const Navbar: React.FC = () => {
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();
  
  const navItems: NavItem[] = [
    { 
      label: 'TiGER', 
      href: '/' 
    },
    { 
      label: t('nav.products'),
      href: '/#features',
      dropdown: [
        { label: t('nav.features.cadSurface'), href: '/Features/ContinuousSurface' },
        { label: t('nav.features.tetrahedral'), href: '/Features/TetrahedralMesh' },
        { label: t('nav.features.surfaceRemeshing'), href: '/Features/SurfaceRemeshing' },
        { label: t('nav.features.boundaryLayer'), href: '/Features/BoundaryLayer' },
        { label: t('nav.features.surfaceWrapping'), href: '/Features/SurfaceWrapping' },
        { label: t('nav.features.discreteToolkit'), href: '/Features/DiscreteToolkit' },         
        { label: t('nav.features.geometryEngine'), href: '/Features/GeometryEngine' },
        { label: t('nav.features.sizingControl'), href: '/Features/SizingControl' },
      ]
    },
    { 
      label: t('nav.applications'), 
      href: '/solutions' 
    },
    { 
      label: t('nav.services'), 
      href: '/services' 
    }, 
    { label: t('nav.about'), href: '/about' },
    { 
      label: t('nav.contact'), 
      href: '/contact',
      dropdown: [
        { label: t('nav.joinUs'), href: '/careers' }
      ]
    },
  ];
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  // Helper function to determine if href is a route or anchor
  const isRoute = (href: string | undefined) => {
    if (!href) return false;
    return href.startsWith('/') && !href.includes('#');
  };

  const isAnchor = (href: string | undefined) => {
    if (!href) return false;
    return href.includes('#');
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMouseEnter = (label: string) => {
    setActiveDropdown(label);
  };

  const handleMouseLeave = () => {
    setActiveDropdown(null);
  };

  const toggleMobileExpand = (label: string) => {
    setMobileExpanded(mobileExpanded === label ? null : label);
  };

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm py-2' : 'bg-white py-4 border-b border-slate-100'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center cursor-pointer group">
            <img 
              src="/image/logo.png" 
              alt="TiGER Logo" 
              className="h-12 w-auto mr-3 transition-transform group-hover:scale-105"
            />
            <span className="font-bold text-3xl tracking-tight text-slate-900 group-hover:text-tiger-600 transition-colors">
              TiGER
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-10 items-center">
            {navItems.filter(item => item.label !== 'TiGER').map((item) => (
              <div 
                key={item.label} 
                className="relative group"
                onMouseEnter={() => handleMouseEnter(item.label)}
                onMouseLeave={handleMouseLeave}
              >
                {isRoute(item.href) ? (
                  <Link
                    to={item.href || '/'}
                    className="flex items-center text-xl font-medium text-slate-600 hover:text-tiger-600 transition-colors duration-200 py-2"
                  >
                    {item.label}
                    {(item.dropdown || item.groups) && (
                      <ChevronDown size={18} className={`ml-1 transition-transform duration-200 ${activeDropdown === item.label ? 'rotate-180' : ''}`} />
                    )}
                  </Link>
                ) : (
                  <a
                    href={item.href || '#'}
                    className="flex items-center text-xl font-medium text-slate-600 hover:text-tiger-600 transition-colors duration-200 py-2"
                  >
                    {item.label}
                    {(item.dropdown || item.groups) && (
                      <ChevronDown size={18} className={`ml-1 transition-transform duration-200 ${activeDropdown === item.label ? 'rotate-180' : ''}`} />
                    )}
                  </a>
                )}

                {/* Simple Dropdown */}
                {item.dropdown && activeDropdown === item.label && (
                  <div className="absolute left-0 mt-0 w-72 bg-white rounded-lg shadow-xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="py-2">
                      {item.dropdown.map((subItem) => {
                        // 可点击的项目：CAD曲面网格生成、四面体网格生成、附面层网格生成、表面重网格化、网格疏密控制、加入我们
                        const clickableItems = [
                          t('nav.features.cadSurface'),
                          t('nav.features.tetrahedral'),
                          t('nav.features.boundaryLayer'),
                          t('nav.features.surfaceRemeshing'),
                          t('nav.features.sizingControl'),
                          t('nav.joinUs')
                        ];
                        const isClickable = clickableItems.includes(subItem.label) || (subItem.href && subItem.href !== '#');
                        
                        if (isClickable && isRoute(subItem.href)) {
                          return (
                            <Link
                              key={subItem.label}
                              to={subItem.href}
                              className="block px-4 py-3 text-base text-slate-700 hover:bg-tiger-50 hover:text-tiger-600"
                            >
                              {subItem.label}
                            </Link>
                          );
                        } else if (isClickable) {
                          return (
                            <a
                              key={subItem.label}
                              href={subItem.href}
                              className="block px-4 py-3 text-base text-slate-700 hover:bg-tiger-50 hover:text-tiger-600"
                            >
                              {subItem.label}
                            </a>
                          );
                        } else {
                          // 不可点击的项目
                          return (
                            <div
                              key={subItem.label}
                              className="block px-4 py-3 text-base text-slate-400 cursor-not-allowed opacity-60"
                            >
                              {subItem.label}
                              <span className="ml-2 text-xs text-slate-400">{language === 'zh' ? '敬请期待' : 'Coming Soon'}</span>
                            </div>
                          );
                        }
                      })}
                    </div>
                  </div>
                )}

                {/* Grouped Dropdown (Mega Menu style) */}
                {item.groups && activeDropdown === item.label && (
                  <div className="absolute left-1/2 transform -translate-x-1/2 mt-0 w-[600px] bg-white rounded-lg shadow-xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="grid grid-cols-2 gap-0">
                      {item.groups.map((group, idx) => (
                        <div key={group.label} className={`p-8 ${idx === 0 ? 'bg-slate-50/50 border-r border-slate-100' : ''}`}>
                          <h4 className="text-base font-bold text-tiger-600 uppercase tracking-wider mb-6">{group.label}</h4>
                          <div className="space-y-4">
                            {group.items.map((subItem) => {
                              if (isRoute(subItem.href)) {
                                return (
                                  <Link
                                    key={subItem.label}
                                    to={subItem.href}
                                    className="block text-base text-slate-700 hover:text-tiger-600 font-medium group/link flex items-center"
                                  >
                                    <ChevronRight size={16} className="mr-2 text-slate-300 group-hover/link:text-tiger-500" />
                                    {subItem.label}
                                  </Link>
                                );
                              }
                              return (
                                <a
                                  key={subItem.label}
                                  href={subItem.href}
                                  className="block text-base text-slate-700 hover:text-tiger-600 font-medium group/link flex items-center"
                                >
                                  <ChevronRight size={16} className="mr-2 text-slate-300 group-hover/link:text-tiger-500" />
                                  {subItem.label}
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Language Switcher & CTA Button (Desktop) */}
          <div className="hidden md:flex items-center space-x-4 pl-4">
            {/* Language Switcher */}
            <div className="relative group">
              <button
                onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg text-slate-600 hover:text-tiger-600 hover:bg-tiger-50 transition-all duration-200"
                title={language === 'zh' ? 'Switch to English' : '切换到中文'}
              >
                <Globe size={20} />
                <span className="font-medium text-base">{language === 'zh' ? '中文' : 'EN'}</span>
              </button>
            </div>
            
            {/* Call to Action Button */}
            <a
              href="https://pan.baidu.com/s/1TrUt8SK1UgMTb3TKoUQs9A?pwd=fct6#list/path=%2F"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 rounded-full font-semibold text-lg bg-tiger-600 text-white hover:bg-tiger-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              {language === 'zh' ? '申请试用' : 'Apply for Trial'}
            </a>
          </div>

          {/* Mobile menu button & Language Switcher */}
          <div className="md:hidden flex items-center space-x-2">
            {/* Language Switcher (Mobile) */}
            <button
              onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
              className="flex items-center space-x-1 px-3 py-2 rounded-lg text-slate-600 hover:text-tiger-600 hover:bg-tiger-50 transition-all"
            >
              <Globe size={18} />
              <span className="font-medium text-sm">{language === 'zh' ? '中文' : 'EN'}</span>
            </button>
            
            {/* Menu Toggle Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-slate-600 hover:text-tiger-600 focus:outline-none"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white shadow-xl absolute w-full top-full left-0 border-t border-slate-100 h-screen overflow-y-auto pb-20 ">
          <div className="px-4 pt-2 pb-6 space-y-1">
            {navItems.filter(item => item.label !== 'TiGER').map((item) => (
              <div key={item.label} className="border-b border-slate-50 last:border-0">
                <div className="flex items-center justify-between py-5 px-2 text-xl font-medium text-slate-700">
                  {isRoute(item.href) ? (
                    <Link 
                      to={item.href || '/'} 
                      className="flex-1"
                      onClick={() => setIsOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a 
                      href={item.href || '#'} 
                      className={item.href ? "flex-1" : "flex-1 cursor-default"}
                      onClick={(e) => {
                        if (item.href) {
                          setIsOpen(false);
                        } else {
                          e.preventDefault();
                          if (item.dropdown || item.groups) toggleMobileExpand(item.label);
                        }
                      }}
                    >
                      {item.label}
                    </a>
                  )}
                  
                  {(item.dropdown || item.groups) && (
                    <div 
                      className="p-2 -mr-2 cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleMobileExpand(item.label);
                      }}
                    >
                      <ChevronDown size={20} className={`text-slate-400 transition-transform ${mobileExpanded === item.label ? 'rotate-180' : ''}`} />
                    </div>
                  )}
                </div>

                {/* Mobile Dropdown Items */}
                {mobileExpanded === item.label && item.dropdown && (
                  <div className="bg-slate-50 rounded-lg mb-2 px-4 py-2">
                    {item.dropdown.map((subItem) => {
                      // 可点击的项目：CAD曲面网格生成、四面体网格生成、附面层网格生成、表面重网格化、网格疏密控制、加入我们
                      const clickableItems = [
                        t('nav.features.cadSurface'),
                        t('nav.features.tetrahedral'),
                        t('nav.features.boundaryLayer'),
                        t('nav.features.surfaceRemeshing'),
                        t('nav.features.sizingControl'),
                        t('nav.joinUs')
                      ];
                      const isClickable = clickableItems.includes(subItem.label) || (subItem.href && subItem.href !== '#');
                      
                      if (isClickable && isRoute(subItem.href)) {
                        return (
                          <Link
                            key={subItem.label}
                            to={subItem.href}
                            className="block py-4 text-base text-slate-600 border-b border-slate-100 last:border-0 hover:text-tiger-600"
                            onClick={() => setIsOpen(false)}
                          >
                            {subItem.label}
                          </Link>
                        );
                      } else if (isClickable) {
                        return (
                          <a
                            key={subItem.label}
                            href={subItem.href}
                            className="block py-4 text-base text-slate-600 border-b border-slate-100 last:border-0 hover:text-tiger-600"
                            onClick={() => setIsOpen(false)}
                          >
                            {subItem.label}
                          </a>
                        );
                      } else {
                        // 不可点击的项目
                        return (
                          <div
                            key={subItem.label}
                            className="block py-4 text-base text-slate-400 border-b border-slate-100 last:border-0 cursor-not-allowed opacity-60"
                          >
                            {subItem.label}
                            <span className="ml-2 text-xs text-slate-400">{language === 'zh' ? '敬请期待' : 'Coming Soon'}</span>
                          </div>
                        );
                      }
                    })}
                  </div>
                )}

                {/* Mobile Grouped Items */}
                {mobileExpanded === item.label && item.groups && (
                  <div className="bg-slate-50 rounded-lg mb-2 px-4 py-2 space-y-4">
                    {item.groups.map((group) => (
                      <div key={group.label}>
                        <h5 className="text-sm font-bold text-tiger-500 uppercase tracking-wide py-3">{group.label}</h5>
                        {group.items.map((subItem) => {
                          if (isRoute(subItem.href)) {
                            return (
                              <Link
                                key={subItem.label}
                                to={subItem.href}
                                className="block py-3 text-base text-slate-600 hover:text-tiger-600 pl-2 border-l-2 border-slate-200 hover:border-tiger-400"
                                onClick={() => setIsOpen(false)}
                              >
                                {subItem.label}
                              </Link>
                            );
                          }
                          return (
                            <a
                              key={subItem.label}
                              href={subItem.href}
                              className="block py-3 text-base text-slate-600 hover:text-tiger-600 pl-2 border-l-2 border-slate-200 hover:border-tiger-400"
                              onClick={() => setIsOpen(false)}
                            >
                              {subItem.label}
                            </a>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="pt-6 px-2">
              <a
                href="https://pan.baidu.com/s/1TrUt8SK1UgMTb3TKoUQs9A?pwd=fct6#list/path=%2F"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center px-4 py-4 bg-tiger-600 text-white font-medium text-lg rounded-lg hover:bg-tiger-700 shadow-md"
                onClick={() => setIsOpen(false)}
              >
                {language === 'zh' ? '申请试用' : 'Apply for Trial'}
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;