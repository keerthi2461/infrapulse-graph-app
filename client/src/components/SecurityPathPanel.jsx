import React from 'react';
import { ShieldCheck, ArrowRight, ShieldAlert } from 'lucide-react';

export default function SecurityPathPanel({ securityData }) {
  const paths = securityData?.paths || [];

  return (
    <div className="bg-[#ffffff] border border-[#dee2de] rounded-[16px] p-6 shadow-subtle space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-[8px] bg-[#f9faf7] border border-[#dee2de] flex items-center justify-center text-[#282834]">
            <ShieldCheck className="w-5 h-5 text-[#0081c0]" />
          </div>
          <div>
            <h2 className="font-serif text-[27px] font-normal text-[#2c2c2c]">Transitive Security & Secret Vault Reachability</h2>
            <p className="text-[15px] text-[#646464]">
              Audit transitive paths connecting untrusted External APIs to Production Vault Secrets & Admin Roles.
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#f9faf7] text-[#2c2c2c] border border-[#dee2de] text-[13px] font-mono font-medium">
          {paths.length} Paths Found
        </span>
      </div>

      {paths.length > 0 ? (
        <div className="space-y-3">
          {paths.map((item, idx) => (
            <div key={idx} className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-[15px] font-medium text-[#171717]">
                  <ShieldAlert className="w-4 h-4 text-[#0081c0]" />
                  <span>Security Access Chain #{idx + 1}</span>
                </div>
                <span className="text-[13px] px-2.5 py-0.5 rounded bg-[#ffffff] text-[#444141] font-mono border border-[#dee2de]">
                  {item.riskLevel} RISK ({item.pathLength} hops)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {item.nodes.map((node, nIdx) => (
                  <React.Fragment key={nIdx}>
                    <div className="px-3 py-1 rounded-[6px] bg-[#ffffff] border border-[#dee2de] text-[13px] font-mono font-medium text-[#171717]">
                      {node.name || node.id} ({node.type})
                    </div>
                    {nIdx < item.nodes.length - 1 && (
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
          No unsafe paths detected between External APIs and Secret Vaults.
        </div>
      )}
    </div>
  );
}
