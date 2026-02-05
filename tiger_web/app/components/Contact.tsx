import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Contact: React.FC = () => {
  const { t } = useLanguage();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    company: '', 
    message: '' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: '' });

    try {
      // 发送数据到后端API
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const result = await response.json();
        setSubmitStatus({ 
          type: 'success', 
          message: t('contact.form.success')
        });
        // 清空表单
        setFormData({ name: '', email: '', phone: '', company: '', message: '' });
      } else {
        const error = await response.json();
        setSubmitStatus({ 
          type: 'error', 
          message: error.message || t('contact.form.error')
        });
      }
    } catch (error) {
      console.error('提交表单时出错:', error);
      setSubmitStatus({ 
        type: 'error', 
        message: t('contact.form.networkError')
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-white relative">
      <div className="absolute top-0 left-0 w-full h-px bg-slate-100"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col lg:flex-row border border-slate-100">
          
          {/* Contact Info */}
          <div className="bg-tiger-900 p-10 lg:w-2/5 text-white flex flex-col justify-between relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-tiger-800 rounded-full opacity-50"></div>
            <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 bg-tiger-800 rounded-full opacity-50"></div>
            
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-6">{t('contact.title')}</h3>
              <p className="text-tiger-100 mb-10 leading-relaxed">
                {t('contact.description')}
              </p>
              
              <div className="space-y-6">
                <div className="flex items-start">
                  <Phone className="h-6 w-6 text-tiger-400 mr-4 mt-1" />
                  <div>
                    <p className="font-semibold text-white">{t('contact.phone')}</p>
                    <p className="text-tiger-100">0571-56289015</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Mail className="h-6 w-6 text-tiger-400 mr-4 mt-1" />
                  <div>
                    <p className="font-semibold text-white">{t('contact.email')}</p>
                    <p className="text-tiger-100">sales@omni-analysis.com</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <MapPin className="h-6 w-6 text-tiger-400 mr-4 mt-1" />
                  <div>
                    <p className="font-semibold text-white">{t('contact.address')}</p>
                    <p className="text-tiger-100">{t('contact.addressValue')}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-12 relative z-10">
              <div className="w-16 h-1 bg-tiger-500 mb-6"></div>
              <p className="text-sm text-tiger-300">{t('contact.copyright')}</p>
              <p className="text-sm text-tiger-300">{t('contact.icp')}</p> 
            </div>
          </div>

          {/* Form */}
          <div className="p-10 lg:w-3/5 bg-white">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-1">
                    {t('contact.form.name')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-tiger-500 focus:border-transparent outline-none transition-all focus:bg-white"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-1">
                    {t('contact.form.phone')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    id="phone"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-tiger-500 focus:border-transparent outline-none transition-all focus:bg-white"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder={t('contact.form.phonePlaceholder')}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1">
                    {t('contact.form.email')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-tiger-500 focus:border-transparent outline-none transition-all focus:bg-white"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label htmlFor="company" className="block text-sm font-semibold text-slate-700 mb-1">
                    {t('contact.form.company')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="company"
                    id="company"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-tiger-500 focus:border-transparent outline-none transition-all focus:bg-white"
                    value={formData.company}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-semibold text-slate-700 mb-1">
                  {t('contact.form.message')} <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="message"
                  id="message"
                  rows={4}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-tiger-500 focus:border-transparent outline-none transition-all focus:bg-white resize-none"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t('contact.form.messagePlaceholder')}
                  disabled={isSubmitting}
                ></textarea>
              </div>

              {/* 提交状态提示 */}
              {submitStatus.type && (
                <div className={`p-4 rounded-lg ${
                  submitStatus.type === 'success' 
                    ? 'bg-green-50 text-green-800 border border-green-200' 
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {submitStatus.message}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-tiger-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:bg-tiger-700 transition-colors shadow-lg shadow-tiger-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {t('contact.form.submitting')}
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    {t('contact.form.submit')}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
