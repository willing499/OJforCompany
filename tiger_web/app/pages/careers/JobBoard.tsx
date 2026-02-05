
import React, { useState, useMemo } from 'react';
import { MOCK_JOBS, JobType, JobCategory, FilterState } from '../data/mockJobs';

const JobBoard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<JobType>(JobType.SOCIAL);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    location: '',
    category: '',
    type: JobType.SOCIAL
  });

  const categories = Object.values(JobCategory);
  const locations = ['全部', '杭州', '上海', '北京', '深圳', '南京', '西安'];

  const filteredJobs = useMemo(() => {
    return MOCK_JOBS.filter(job => {
      const matchType = job.type === activeTab;
      const matchSearch = job.title.toLowerCase().includes(filters.search.toLowerCase()) || 
                          job.department.toLowerCase().includes(filters.search.toLowerCase());
      const matchCategory = filters.category === '' || filters.category === '全部' || job.category === filters.category;
      const matchLocation = filters.location === '' || filters.location === '全部' || job.location === filters.location;
      
      return matchType && matchSearch && matchCategory && matchLocation;
    });
  }, [activeTab, filters]);

  return (
    <section className="py-16 bg-white" id="jobs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Recruitment Type Tabs */}
        <div className="flex border-b border-gray-100 mb-10">
          {[JobType.SOCIAL, JobType.CAMPUS, JobType.INTERN].map((type) => (
            <button
              key={type}
              onClick={() => setActiveTab(type)}
              className={`pb-4 px-8 text-lg font-bold transition-all relative ${
                activeTab === type ? 'text-[#0081C9]' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {type}
              {activeTab === type && (
                <div className="absolute bottom-0 left-0 w-full h-1 bg-[#0081C9] rounded-t-full"></div>
              )}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          <div className="md:col-span-2 relative">
            <input
              type="text"
              placeholder="搜索职位关键字/部门..."
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0081C9] focus:border-transparent transition-all"
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
            />
            <svg className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          
          <select
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0081C9] appearance-none bg-no-repeat bg-[right_1rem_center] bg-[length:1em_1em]"
            style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`}}
            value={filters.location}
            onChange={(e) => setFilters({...filters, location: e.target.value})}
          >
            <option value="">工作地点 (全部)</option>
            {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
          </select>

          <select
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0081C9] appearance-none bg-no-repeat bg-[right_1rem_center] bg-[length:1em_1em]"
            style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`}}
            value={filters.category}
            onChange={(e) => setFilters({...filters, category: e.target.value})}
          >
            <option value="">职位类别 (全部)</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        {/* Job List */}
        <div className="space-y-4">
          <div className="hidden md:grid grid-cols-12 px-6 py-4 bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-wider rounded-t-lg">
            <div className="col-span-5">职位名称</div>
            <div className="col-span-2">工作地点</div>
            <div className="col-span-2">职位类别</div>
            <div className="col-span-2 text-right">发布时间</div>
            <div className="col-span-1"></div>
          </div>

          {filteredJobs.length > 0 ? (
            filteredJobs.map(job => (
              <div 
                key={job.id} 
                className="group md:grid grid-cols-12 items-center px-6 py-6 border border-gray-100 rounded-xl hover:shadow-xl hover:border-[#0081C9]/30 transition-all cursor-pointer bg-white"
              >
                <div className="col-span-5">
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#0081C9] transition-colors">{job.title}</h3>
                  <div className="text-sm text-gray-500 mt-1">{job.department}</div>
                </div>
                <div className="col-span-2 mt-2 md:mt-0 text-sm font-medium text-gray-600 flex items-center">
                  <svg className="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  {job.location}
                </div>
                <div className="col-span-2 mt-1 md:mt-0">
                  <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-md uppercase">
                    {job.category}
                  </span>
                </div>
                <div className="col-span-2 mt-1 md:mt-0 text-right text-sm text-gray-400 font-medium">
                  {job.publishDate}
                </div>
                <div className="col-span-1 mt-4 md:mt-0 flex justify-end">
                   <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center group-hover:bg-[#0081C9] group-hover:border-[#0081C9] transition-all">
                      <svg className="w-5 h-5 text-gray-300 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                   </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-20 text-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">暂无符合条件的职位</h3>
              <p className="text-gray-500 mt-2">请尝试调整搜索关键词或筛选条件</p>
            </div>
          )}
        </div>

        {/* Pagination placeholder */}
        {filteredJobs.length > 0 && (
          <div className="mt-12 flex justify-center space-x-2">
            <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:border-[#0081C9] hover:text-[#0081C9] transition-all">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#0081C9] text-white font-bold shadow-md">1</button>
            <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:border-[#0081C9] hover:text-[#0081C9] transition-all">2</button>
            <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:border-[#0081C9] hover:text-[#0081C9] transition-all">3</button>
            <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:border-[#0081C9] hover:text-[#0081C9] transition-all">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default JobBoard;
