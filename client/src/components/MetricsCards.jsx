import React from 'react';
import { Server, Database, Key, Share2, AlertTriangle } from 'lucide-react';

export default function MetricsCards({ metrics }) {
  if (!metrics) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      <div className="bg-[#ffffff] border border-[#dee2de] rounded-[12px] p-4 flex items-center justify-between shadow-subtle">
        <div>
          <p className="text-[13px] text-[#646464] font-medium">Total Graph Nodes</p>
          <p className="font-serif text-[27px] text-[#2c2c2c] mt-0.5">{metrics.totalNodes || 0}</p>
        </div>
        <div className="p-2.5 bg-[#f9faf7] border border-[#dee2de] rounded-[8px] text-[#41a1cf]">
          <Server className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-[#ffffff] border border-[#dee2de] rounded-[12px] p-4 flex items-center justify-between shadow-subtle">
        <div>
          <p className="text-[13px] text-[#646464] font-medium">Microservices</p>
          <p className="font-serif text-[27px] text-[#41a1cf] mt-0.5">{metrics.microservices || 6}</p>
        </div>
        <div className="p-2.5 bg-[#f9faf7] border border-[#dee2de] rounded-[8px] text-[#282834]">
          <Share2 className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-[#ffffff] border border-[#dee2de] rounded-[12px] p-4 flex items-center justify-between shadow-subtle">
        <div>
          <p className="text-[13px] text-[#646464] font-medium">Databases & Caches</p>
          <p className="font-serif text-[27px] text-[#0081c0] mt-0.5">{metrics.databases || 3}</p>
        </div>
        <div className="p-2.5 bg-[#f9faf7] border border-[#dee2de] rounded-[8px] text-[#0081c0]">
          <Database className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-[#ffffff] border border-[#dee2de] rounded-[12px] p-4 flex items-center justify-between shadow-subtle">
        <div>
          <p className="text-[13px] text-[#646464] font-medium">Secret Vaults</p>
          <p className="font-serif text-[27px] text-[#282834] mt-0.5">{metrics.secretVaults || 2}</p>
        </div>
        <div className="p-2.5 bg-[#f9faf7] border border-[#dee2de] rounded-[8px] text-[#282834]">
          <Key className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-[#ffffff] border border-[#dee2de] rounded-[12px] p-4 flex items-center justify-between shadow-subtle">
        <div>
          <p className="text-[13px] text-[#646464] font-medium">Boot Deadlocks</p>
          <p className="font-serif text-[27px] text-[#1f1f29] mt-0.5">{metrics.deadlocksDetected || 1}</p>
        </div>
        <div className="p-2.5 bg-[#f9faf7] border border-[#dee2de] rounded-[8px] text-[#1f1f29]">
          <AlertTriangle className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
