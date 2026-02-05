import React, { useEffect, useMemo, useState } from 'react';

interface LoginEvent {
  type: 'login' | 'register';
  userId: string;
  phone: string;
  ip: string;
  time: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const LoginLogs: React.FC = () => {
  const [events, setEvents] = useState<LoginEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'login' | 'register'>('all');

  const fetchEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/admin/logins`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || '获取登录信息失败');
      }
      const list = Array.isArray(data.data) ? data.data : [];
      setEvents(list);
    } catch (err: any) {
      setError(err.message || '获取登录信息失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return events
      .filter((event) => (typeFilter === 'all' ? true : event.type === typeFilter))
      .filter((event) => {
        if (!normalized) return true;
        return (
          event.phone.toLowerCase().includes(normalized) ||
          event.userId.toLowerCase().includes(normalized) ||
          event.ip.toLowerCase().includes(normalized)
        );
      })
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
  }, [events, query, typeFilter]);

  const total = events.length;
  const logins = events.filter((event) => event.type === 'login').length;
  const registers = events.filter((event) => event.type === 'register').length;

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-black text-slate-900">登录信息管理</h1>
              <p className="text-slate-500 mt-2">查看“联系我们/加入我们”模块的登录与注册记录。</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-full px-4 py-2">
                <span>总计 {total}</span>
                <span className="text-slate-300">|</span>
                <span>登录 {logins}</span>
                <span className="text-slate-300">|</span>
                <span>注册 {registers}</span>
              </div>
              <button
                onClick={fetchEvents}
                className="px-4 py-2 rounded-full bg-[#0081C9] text-white font-semibold hover:bg-[#006ca8] transition-colors disabled:opacity-60"
                disabled={loading}
              >
                {loading ? '刷新中...' : '刷新'}
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_auto]">
            <div className="relative">
              <input
                type="text"
                placeholder="搜索手机号 / 用户ID / IP"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0081C9]"
              />
            </div>
            <div className="flex items-center gap-2">
              {['all', 'login', 'register'].map((type) => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type as 'all' | 'login' | 'register')}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                    typeFilter === type
                      ? 'bg-[#0081C9] text-white border-transparent'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-[#0081C9] hover:text-[#0081C9]'
                  }`}
                >
                  {type === 'all' ? '全部' : type === 'login' ? '登录' : '注册'}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-100 text-slate-600 uppercase text-xs tracking-wide">
                  <tr>
                    <th className="px-5 py-4 text-left font-semibold">时间</th>
                    <th className="px-5 py-4 text-left font-semibold">类型</th>
                    <th className="px-5 py-4 text-left font-semibold">手机号</th>
                    <th className="px-5 py-4 text-left font-semibold">用户ID</th>
                    <th className="px-5 py-4 text-left font-semibold">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtered.map((event) => (
                    <tr key={`${event.time}-${event.userId}-${event.type}`} className="bg-white">
                      <td className="px-5 py-4 text-slate-600">
                        {new Date(event.time).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                            event.type === 'login'
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-blue-50 text-blue-600'
                          }`}
                        >
                          {event.type === 'login' ? '登录' : '注册'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-800 font-semibold">{event.phone}</td>
                      <td className="px-5 py-4 text-slate-500">{event.userId}</td>
                      <td className="px-5 py-4 text-slate-500">{event.ip}</td>
                    </tr>
                  ))}
                  {!loading && filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                        暂无记录
                      </td>
                    </tr>
                  )}
                  {loading && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                        正在加载...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              数据来源：`/api/admin/logins`，仅用于本地管理查看。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginLogs;
