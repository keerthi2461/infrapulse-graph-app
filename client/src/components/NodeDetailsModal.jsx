import React from 'react';
import { X, Server, Flame } from 'lucide-react';

export default function NodeDetailsModal({ node, onClose, onSimulateOutage }) {
  if (!node) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-[#ffffff] border-l border-[#dee2de] shadow-subtle z-50 p-6 flex flex-col justify-between backdrop-blur animate-in slide-in-from-right">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#dee2de] pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-[8px] bg-[#f9faf7] border border-[#dee2de] flex items-center justify-center text-[#282834]">
              <Server className="w-5 h-5 text-[#41a1cf]" />
            </div>
            <div>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#f9faf7] text-[#444141] font-mono border border-[#dee2de] uppercase">
                {node.type || 'Node'}
              </span>
              <h3 className="font-serif text-[22px] font-normal text-[#2c2c2c] mt-1">{node.name || node.id}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[8px] text-[#646464] hover:text-[#171717] hover:bg-[#f9faf7] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Properties */}
        <div className="space-y-4">
          <h4 className="text-[13px] font-medium text-[#646464]">Node Properties:</h4>
          
          <div className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] p-4 space-y-2.5 text-[13px] font-mono">
            <div className="flex justify-between border-b border-[#dee2de] pb-2">
              <span className="text-[#646464]">ID:</span>
              <span className="text-[#171717] font-medium">{node.id}</span>
            </div>

            {Object.entries(node).map(([key, val]) => {
              if (['id', 'name', 'type', 'labels'].includes(key)) return null;
              return (
                <div key={key} className="flex justify-between border-b border-[#dee2de]/60 pb-1.5">
                  <span className="text-[#646464]">{key}:</span>
                  <span className="text-[#171717]">{String(val)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-4 border-t border-[#dee2de]">
        <button
          onClick={() => onSimulateOutage(node.id)}
          className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-[8px] bg-transparent border border-[#41a1cf] text-[#41a1cf] font-medium text-[15px] hover:bg-[#41a1cf]/5 transition group"
        >
          <Flame className="w-4 h-4 text-[#0081c0]" />
          <span>Simulate Outage For This Node</span>
        </button>
      </div>
    </div>
  );
}
