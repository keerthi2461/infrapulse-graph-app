import React, { useState } from 'react';
import { Flame, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function BlastRadiusPanel({ nodes, onRunSimulation, blastData, onClearSimulation }) {
  const [selectedNodeId, setSelectedNodeId] = useState('');

  const handleSimulate = (e) => {
    e.preventDefault();
    if (selectedNodeId) {
      onRunSimulation(selectedNodeId);
    }
  };

  return (
    <div className="bg-[#ffffff] border border-[#dee2de] rounded-[16px] p-6 shadow-subtle space-y-6">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#f9faf7] border border-[#dee2de] flex items-center justify-center text-[#282834]">
          <Flame className="w-5 h-5 text-[#0081c0]" />
        </div>
        <div>
          <h2 className="font-serif text-[27px] font-normal text-[#2c2c2c]">Outage & Blast Radius Simulator</h2>
          <p className="text-[15px] text-[#646464]">
            Simulate a component outage to execute parameterised multi-hop Cypher path traversals in CognoDB.
          </p>
        </div>
      </div>

      {/* Simulator Control Form */}
      <form onSubmit={handleSimulate} className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[240px]">
          <label className="block text-[13px] font-medium text-[#444141] mb-1.5">
            Select Failed Component (Root Failure):
          </label>
          <select
            value={selectedNodeId}
            onChange={(e) => setSelectedNodeId(e.target.value)}
            className="w-full bg-[#f9faf7] border border-[#dee2de] text-[15px] text-[#171717] rounded-[8px] px-3.5 py-2 focus:border-[#41a1cf] focus:outline-none transition"
          >
            <option value="">-- Choose a Node to Fail --</option>
            {nodes?.map((node) => (
              <option key={node.id} value={node.id}>
                {node.type}: {node.name || node.id} ({node.team || node.engine || node.provider || 'Core'})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end space-x-3 pt-5">
          {/* Primary Outlined CTA Button */}
          <button
            type="submit"
            disabled={!selectedNodeId}
            className="flex items-center space-x-2 px-4 py-2 rounded-[8px] bg-transparent border border-[#41a1cf] disabled:opacity-40 text-[#41a1cf] font-medium text-[15px] hover:bg-[#41a1cf]/5 transition group"
          >
            <span>Simulate Outage</span>
            <div className="w-4 h-4 rounded-full border border-[#41a1cf] flex items-center justify-center group-hover:bg-[#41a1cf] group-hover:text-white transition">
              <span className="text-[10px] leading-none">→</span>
            </div>
          </button>

          {blastData && (
            <button
              type="button"
              onClick={onClearSimulation}
              className="px-4 py-2 rounded-[8px] bg-transparent border border-[#282834] text-[#282834] text-[15px] font-medium transition"
            >
              Reset
            </button>
          )}
        </div>
      </form>

      {/* Simulation Results */}
      {blastData ? (
        <div className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#dee2de] pb-3">
            <div className="flex items-center space-x-3">
              <span className="px-2.5 py-0.5 rounded bg-[#1f1f29] text-white font-mono text-[11px] font-medium">
                FAILED ROOT
              </span>
              <h3 className="text-[15px] font-medium text-[#171717]">
                {blastData.failedNode.name || blastData.failedNode.id} ({blastData.failedNode.type})
              </h3>
            </div>
            <div className="flex items-center space-x-4 text-[13px] font-mono text-[#646464]">
              <span>Total Impacted: <strong className="text-[#171717]">{blastData.totalImpacted}</strong></span>
              <span>Max Depth: <strong className="text-[#0081c0]">{blastData.maxDepthReached} hops</strong></span>
            </div>
          </div>

          {blastData.impactedNodes.length > 0 ? (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              <p className="text-[13px] font-medium text-[#646464]">Cascading Affected Components:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {blastData.impactedNodes.map(({ node, depth }) => (
                  <div key={node.id} className="flex items-center justify-between bg-[#ffffff] border border-[#dee2de] p-3 rounded-[8px]">
                    <div className="flex items-center space-x-2.5">
                      <span className={`w-2 h-2 rounded-full ${depth === 1 ? 'bg-[#41a1cf]' : 'bg-[#282834]'}`}></span>
                      <div>
                        <p className="text-[15px] font-medium text-[#171717]">{node.name || node.id}</p>
                        <p className="text-[13px] text-[#646464]">{node.type} • {node.team || 'Infrastructure'}</p>
                      </div>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-[#f9faf7] border border-[#dee2de] text-[#444141] font-mono">
                      Tier {depth} Impact
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-[#0081c0] text-[15px] py-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Isolated component: No downstream dependencies impacted.</span>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] p-6 text-center text-[#646464] text-[15px]">
          Select any infrastructure node above to run a live graph cascade simulation.
        </div>
      )}
    </div>
  );
}
