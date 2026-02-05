import React, { useEffect, useMemo, useState } from 'react';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  ip: string;
  time: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const ContactMessages: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const fetchMessages = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/admin/contacts`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || '获取留言失败');
      }
      const list = Array.isArray(data.data) ? data.data : [];
      setMessages(list);
    } catch (err: any) {
      setError(err.message || '获取留言失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return messages
      .filter((item) => {
        if (!normalized) return true;
        return (
          item.name.toLowerCase().includes(normalized) ||
          item.email.toLowerCase().includes(normalized) ||
          item.phone.toLowerCase().includes(normalized) ||
          item.company.toLowerCase().includes(normalized)
        );
      })
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
  }, [messages, query]);

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-black text-slate-900">联系表单管理</h1>
              <p className="text-slate-500 mt-2">查看“联系我们”表单的用户提交内容。</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-full px-4 py-2">
                总计 {messages.length}
              </div>
              <button
                onClick={fetchMessages}
                className="px-4 py-2 rounded-full bg-[#0081C9] text-white font-semibold hover:bg-[#006ca8] transition-colors disabled:opacity-60"
                disabled={loading}
              >
                {loading ? '刷新中...' : '刷新'}
              </button>
            </div>
          </div>

          <div className="mt-8">
            <input
              type="text"
              placeholder="搜索姓名 / 手机 / 邮箱 / 公司"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0081C9]"
            />
          </div>

          <div className="mt-6">
            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="space-y-4">
              {filtered.map((item) => (
                <div key={item.id} className="border border-slate-200 rounded-2xl p-5 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-lg font-semibold text-slate-900">{item.name}</div>
                      <div className="text-sm text-slate-500">{item.company}</div>
                    </div>
                    <div className="text-sm text-slate-400">{new Date(item.time).toLocaleString()}</div>
                  </div>
                  <div className="mt-3 text-sm text-slate-600">{item.message}</div>
                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="bg-slate-100 px-3 py-1 rounded-full">手机 {item.phone}</span>
                    <span className="bg-slate-100 px-3 py-1 rounded-full">邮箱 {item.email}</span>
                    <span className="bg-slate-100 px-3 py-1 rounded-full">IP {item.ip}</span>
                  </div>
                </div>
              ))}

              {!loading && filtered.length === 0 && (
                <div className="border border-dashed border-slate-200 rounded-2xl p-10 text-center text-slate-400">
                  暂无留言
                </div>
              )}

              {loading && (
                <div className="border border-dashed border-slate-200 rounded-2xl p-10 text-center text-slate-400">
                  正在加载...
                </div>
              )}
            </div>

            <p className="mt-4 text-xs text-slate-400">
              数据来源：`/api/admin/contacts`，仅用于本地管理查看。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactMessages;
