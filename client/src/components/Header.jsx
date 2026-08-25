import React from 'react';
import { Home, Layers, ShieldAlert, Code2 } from 'lucide-react';

export default function Header({ connectionStatus, onRefresh, activeTab, setActiveTab }) {
  const isConnected = connectionStatus?.cognodb?.isConnected;

  return (
    <header className="sticky top-4 z-50 px-4 sm:px-6 max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-4 py-2">
      {/* Brand Title */}
      <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setActiveTab('landing')}>
        <span className="font-serif text-2xl text-[#171717] tracking-tight font-normal">InfraPulse</span>
        <span className="text-[12px] px-2.5 py-0.5 rounded-full bg-[#f9faf7] text-[#2c2c2c] border border-[#dee2de] font-mono font-medium">
          CognoDB
        </span>
      </div>

      {/* High-Visibility Frosted Navigation Pill */}
      <nav className="flex items-center bg-[#ffffff]/90 backdrop-blur-md px-2 py-1.5 rounded-full border border-[#dee2de] shadow-sm space-x-1">
        <button
          onClick={() => setActiveTab('landing')}
          className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-[14px] font-medium transition ${
            activeTab === 'landing'
              ? 'bg-[#1f1f29] text-white shadow-sm'
              : 'text-[#2c2c2c] hover:text-[#171717] hover:bg-[#f9faf7]'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Home</span>
        </button>

        <button
          onClick={() => setActiveTab('topology')}
          className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-[14px] font-medium transition ${
            activeTab === 'topology'
              ? 'bg-[#1f1f29] text-white shadow-sm'
              : 'text-[#2c2c2c] hover:text-[#171717] hover:bg-[#f9faf7]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Graph Canvas</span>
        </button>

        <button
          onClick={() => setActiveTab('blast-radius')}
          className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-[14px] font-medium transition ${
            activeTab === 'blast-radius'
              ? 'bg-[#1f1f29] text-white shadow-sm'
              : 'text-[#2c2c2c] hover:text-[#171717] hover:bg-[#f9faf7]'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-[#41a1cf]" />
          <span>Outage Simulator</span>
        </button>

        <button
          onClick={() => setActiveTab('query-workbench')}
          className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-[14px] font-medium transition ${
            activeTab === 'query-workbench'
              ? 'bg-[#1f1f29] text-white shadow-sm'
              : 'text-[#2c2c2c] hover:text-[#171717] hover:bg-[#f9faf7]'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Cypher Workbench</span>
        </button>
      </nav>

      {/* Database Connection Status Badge */}
      <div className="flex items-center space-x-3">
        <div className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-full border text-[13px] font-medium ${
          isConnected 
            ? 'bg-[#ffffff] text-[#171717] border-[#dee2de] shadow-sm' 
            : 'bg-amber-50 text-amber-900 border-amber-200'
        }`}>
          <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#41a1cf] animate-pulse' : 'bg-amber-500'}`}></span>
          <span>{isConnected ? 'CognoDB Live' : 'Mock Fallback'}</span>
        </div>

        {/* Primary Outlined CTA Action */}
        <button
          onClick={() => setActiveTab('blast-radius')}
          className="flex items-center space-x-2 px-3.5 py-1 rounded-[8px] bg-transparent border border-[#41a1cf] text-[#41a1cf] text-[14px] font-medium hover:bg-[#41a1cf]/5 transition group"
        >
          <span>Simulate Outage</span>
          <div className="w-4 h-4 rounded-full border border-[#41a1cf] flex items-center justify-center group-hover:bg-[#41a1cf] group-hover:text-white transition">
            <span className="text-[10px] leading-none">→</span>
          </div>
        </button>
      </div>
    </header>
  );
}
