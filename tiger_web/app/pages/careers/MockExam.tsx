
import React from 'react';

interface MockExamProps {
  onBack: () => void;
}

const MockExam: React.FC<MockExamProps> = ({ onBack }) => {
  return (
    <div className="bg-white min-h-screen">
      {/* Exam Header */}
      <div className="sticky top-0 bg-[#0081C9] text-white py-4 px-6 flex justify-between items-center shadow-lg z-20">
        <div className="flex items-center space-x-4">
          <button onClick={onBack} className="hover:bg-white/20 p-2 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-bold">TiGER 2024 C++ 研发岗专业笔试 (A)</h2>
        </div>
        <div className="flex items-center space-x-6">
          <div className="bg-white/20 px-4 py-1.5 rounded-lg text-sm font-medium">
            剩余时间: 119:54
          </div>
          <button className="bg-white text-[#0081C9] px-6 py-1.5 rounded-lg font-bold hover:bg-blue-50 transition-colors">
            提交试卷
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-12 px-6">
        <div className="mb-10 p-6 bg-blue-50 rounded-xl border border-blue-100">
          <h3 className="text-blue-800 font-bold mb-2">考生须知：</h3>
          <p className="text-blue-600 text-sm">
            1. 本试卷共三部分，总分 100 分，考试时间 120 分钟。<br />
            2. 编程题支持 C++11/14/17 标准，请注意内存泄漏处理。<br />
            3. 考试期间请勿离开页面，系统将记录切屏行为。
          </p>
        </div>

        {/* Part 1: Choice */}
        <section className="mb-12">
          <div className="flex items-center mb-6">
            <span className="w-1.5 h-6 bg-[#0081C9] rounded-full mr-3"></span>
            <h3 className="text-xl font-black text-gray-900">第一部分：单项选择题 (每题 5 分)</h3>
          </div>
          <div className="space-y-8">
            <div className="space-y-4">
              <p className="font-bold text-gray-800">1. 关于 C++ 内存管理的描述，正确的是：</p>
              <div className="grid grid-cols-1 gap-3">
                {['A. malloc 会调用构造函数，new 也会调用构造函数。', 'B. delete 释放内存时不需要知道指针的具体类型。', 'C. sizeof(void*) 的大小始终是 4 字节。', 'D. std::unique_ptr 不支持拷贝构造，但支持移动构造。'].map((opt, i) => (
                  <label key={i} className="flex items-center p-4 border border-gray-100 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors group">
                    <input type="radio" name="q1" className="w-5 h-5 text-[#0081C9] focus:ring-[#0081C9]" />
                    <span className="ml-3 text-gray-600 group-hover:text-gray-900">{opt}</span>
                  </label>
                ))}
              </div>
            </div>
            {/* Additional Choice Questions would go here */}
          </div>
        </section>

        {/* Part 2: Fill */}
        <section className="mb-12">
          <div className="flex items-center mb-6">
            <span className="w-1.5 h-6 bg-[#0081C9] rounded-full mr-3"></span>
            <h3 className="text-xl font-black text-gray-900">第二部分：填空题 (每题 5 分)</h3>
          </div>
          <div className="space-y-8">
            <div className="space-y-4">
              <p className="font-bold text-gray-800">1. 在 C++11 以后，使用 <input type="text" className="border-b-2 border-gray-300 focus:border-[#0081C9] outline-none px-2 w-32 text-center text-[#0081C9]" /> 关键字可以实现“编译时常量循环”或计算，极大地优化了高性能计算的性能。</p>
            </div>
          </div>
        </section>

        {/* Part 3: Code */}
        <section className="mb-12">
          <div className="flex items-center mb-6">
            <span className="w-1.5 h-6 bg-[#0081C9] rounded-full mr-3"></span>
            <h3 className="text-xl font-black text-gray-900">第三部分：编程题 (共 75 分)</h3>
          </div>
          <div className="space-y-6">
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
              <h4 className="font-bold text-gray-900 mb-2">题目：合并 K 个升序链表</h4>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                给你一个链表数组，每个链表都已经按升序排列。请你将所有链表合并到一个升序链表中，返回合并后的链表。要求时间复杂度尽可能优。
              </p>
              <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-300">
                <p className="text-gray-500 mb-2">// 示例模板</p>
                <p>ListNode* mergeKLists(vector&lt;ListNode*&gt;&amp; lists) {"{"}</p>
                <p className="ml-4">// 请在此处编写代码</p>
                <p>{"}"}</p>
              </div>
            </div>
            <textarea 
              className="w-full h-64 p-4 bg-gray-50 border border-gray-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-[#0081C9] focus:outline-none"
              placeholder="#include <iostream>
#include <vector>
#include <queue>
using namespace std;

// Your code here..."
            ></textarea>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MockExam;
