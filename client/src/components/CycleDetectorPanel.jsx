import React from 'react';
import { Cpu, AlertTriangle, ArrowRight, Code2 } from 'lucide-react';

export default function CycleDetectorPanel({ cyclesData }) {
  const cycles = cyclesData?.cycles || [];

  return (
    <div className="bg-[#ffffff] border border-[#dee2de] rounded-[16px] p-6 shadow-subtle space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-[8px] bg-[#f9faf7] border border-[#dee2de] flex items-center justify-center text-[#282834]">
            <Cpu className="w-5 h-5 text-[#2c2c2c]" />
          </div>
          <div>
            <h2 className="font-serif text-[27px] font-normal text-[#2c2c2c]">Boot Loop & Cycle Deadlock Detector</h2>
            <p className="text-[15px] text-[#646464]">
              Find circular dependency loops that cause system boot deadlocks in microservice clusters.
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#f9faf7] text-[#2c2c2c] border border-[#dee2de] text-[13px] font-mono font-medium">
          {cycles.length} Deadlocks Detected
        </span>
      </div>

      {/* SQL vs Cypher Explanation */}
      <div className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] p-4 space-y-2 text-[15px]">
        <div className="flex items-center space-x-2 text-[#2c2c2c] font-medium">
          <Code2 className="w-4 h-4 text-[#41a1cf]" />
          <span>Why openCypher in CognoDB excels here over SQL:</span>
        </div>
        <p className="text-[#444141] leading-relaxed">
          Detecting arbitrary-length circular loops in SQL requires complex recursive CTEs (`WITH RECURSIVE`) that scale poorly. In CognoDB openCypher, it is a single elegant 2-line query:
        </p>
        <pre className="bg-[#ffffff] text-[#171717] p-3 rounded-[8px] font-mono text-[13px] overflow-x-auto border border-[#dee2de]">
{`MATCH path = (s:Microservice)-[:DEPENDS_ON*2..6]->(s)
RETURN nodes(path) AS cycleNodes, length(path) AS cycleLength`}
        </pre>
      </div>

      {/* Detected Cycles */}
      {cycles.length > 0 ? (
        <div className="space-y-3">
          {cycles.map((cycle, idx) => (
            <div key={idx} className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-[15px] font-medium text-[#171717]">
                  <AlertTriangle className="w-4 h-4 text-[#282834]" />
                  <span>Circular Boot Deadlock #{idx + 1}</span>
                </div>
                <span className="text-[13px] px-2 py-0.5 rounded bg-[#ffffff] text-[#444141] font-mono border border-[#dee2de]">
                  {cycle.cycleLength} Hops Loop
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {cycle.cycleNodes.map((node, nIdx) => (
                  <React.Fragment key={nIdx}>
                    <div className="px-3 py-1 rounded-[6px] bg-[#ffffff] border border-[#dee2de] text-[13px] font-mono font-medium text-[#171717]">
                      {node.name || node.id}
                    </div>
                    {nIdx < cycle.cycleNodes.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-[#b4b8b4]" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] p-6 text-center text-[#646464] text-[15px]">
          No circular dependency deadlocks detected in current graph topology.
        </div>
      )}
    </div>
  );
}
