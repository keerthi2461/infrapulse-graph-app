import React from 'react';
import { 
  Network, 
  Flame, 
  Cpu, 
  ShieldCheck, 
  Database, 
  Layers, 
  Code2, 
  Share2, 
  Key, 
  Server 
} from 'lucide-react';

export default function LandingPage({ setActiveTab, metrics, connectionStatus }) {
  return (
    <div className="space-y-16 pb-16">
      {/* Editorial Hero Section */}
      <section className="bg-[#ffffff] border border-[#dee2de] rounded-[24px] p-8 sm:p-14 shadow-subtle space-y-8">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#f9faf7] border border-[#dee2de] text-[#444141] text-[13px] font-medium font-sans">
            <span className="w-2 h-2 rounded-full bg-[#41a1cf]"></span>
            <span>CognoDB Graph Application • Wexa AI Assignment</span>
          </div>

          {/* ppmondwest / Fraunces Display Serif Headline */}
          <h1 className="font-serif text-[38px] sm:text-[50px] font-normal leading-[1.1] text-[#2c2c2c] tracking-[-0.03em]">
            Cloud Infrastructure <br />
            <span className="text-[#0081c0]">Blast Radius & Dependency Graph</span>
          </h1>

          {/* af / Inter Lead Body Copy */}
          <p className="text-[#444141] text-[16px] sm:text-[18px] leading-[1.5] font-normal font-sans max-w-2xl">
            InfraPulse models microservices, database clusters, secret vaults, and IAM access roles inside <strong>CognoDB Cloud</strong>. It enables engineers to simulate infrastructure failures, analyze multi-hop dependency cascades, and detect circular boot deadlocks.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {/* Primary Outlined CTA Button */}
            <button
              onClick={() => setActiveTab('topology')}
              className="flex items-center space-x-2 px-4 py-2 rounded-[8px] bg-transparent border border-[#41a1cf] text-[#41a1cf] text-[15px] font-medium hover:bg-[#41a1cf]/5 transition group"
            >
              <span>Explore Graph Topology</span>
              <div className="w-5 h-5 rounded-full border border-[#41a1cf] flex items-center justify-center group-hover:bg-[#41a1cf] group-hover:text-white transition">
                <span className="text-[11px] leading-none">→</span>
              </div>
            </button>

            {/* Secondary Outlined Button */}
            <button
              onClick={() => setActiveTab('blast-radius')}
              className="flex items-center space-x-2 px-4 py-2 rounded-[8px] bg-transparent border border-[#282834] text-[#282834] text-[15px] font-medium hover:bg-[#282834]/5 transition"
            >
              <Flame className="w-4 h-4 text-[#444141]" />
              <span>Outage Simulator</span>
            </button>

            {/* Filled Dark Button */}
            <button
              onClick={() => setActiveTab('query-workbench')}
              className="flex items-center space-x-2 px-4 py-2 rounded-[8px] bg-[#1f1f29] border border-[#282834] text-white text-[15px] font-medium hover:bg-[#282834] transition"
            >
              <Code2 className="w-4 h-4 text-white" />
              <span>Cypher Workbench</span>
            </button>
          </div>
        </div>
      </section>

      {/* Feature Showcase Section: Why a Graph Database? */}
      <section className="space-y-8">
        <div className="space-y-2">
          <h2 className="font-serif text-[32px] font-normal leading-[1.1] text-[#2c2c2c]">
            Why a Graph Database?
          </h2>
          <p className="text-[15px] text-[#646464] font-normal max-w-xl">
            Relational SQL databases struggle with variable-depth dependencies. CognoDB openCypher makes graph path traversals native and constant time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-[#ffffff] border border-[#dee2de] rounded-[16px] p-6 space-y-4 shadow-subtle hover:border-[#41a1cf] transition">
            <div className="w-10 h-10 rounded-[8px] bg-[#f9faf7] border border-[#dee2de] flex items-center justify-center text-[#282834]">
              <Flame className="w-5 h-5 text-[#0081c0]" />
            </div>
            <h3 className="font-serif text-[22px] font-normal text-[#2c2c2c]">Multi-Hop Cascade</h3>
            <p className="text-[15px] text-[#444141] leading-[1.5]">
              Traverses downstream microservices affected by a component failure across 5+ variable tiers ($1..6$ hops) without recursive SQL joins.
            </p>
            <div className="pt-2 border-t border-[#dee2de] flex items-center justify-between text-[13px] font-mono text-[#41a1cf]">
              <span>openCypher Traversal</span>
              <span>O(d) Speed</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#ffffff] border border-[#dee2de] rounded-[16px] p-6 space-y-4 shadow-subtle hover:border-[#41a1cf] transition">
            <div className="w-10 h-10 rounded-[8px] bg-[#f9faf7] border border-[#dee2de] flex items-center justify-center text-[#282834]">
              <Cpu className="w-5 h-5 text-[#2c2c2c]" />
            </div>
            <h3 className="font-serif text-[22px] font-normal text-[#2c2c2c]">Boot Loop Deadlocks</h3>
            <p className="text-[15px] text-[#444141] leading-[1.5]">
              Detects circular dependency loops (<code className="text-[#171717] bg-[#f9faf7] px-1.5 py-0.5 rounded">Service A ➔ Service B ➔ Service A</code>) that cause system startup crashes.
            </p>
            <div className="pt-2 border-t border-[#dee2de] flex items-center justify-between text-[13px] font-mono text-[#282834]">
              <span>Cycle Detection</span>
              <span>Single Query</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#ffffff] border border-[#dee2de] rounded-[16px] p-6 space-y-4 shadow-subtle hover:border-[#41a1cf] transition">
            <div className="w-10 h-10 rounded-[8px] bg-[#f9faf7] border border-[#dee2de] flex items-center justify-center text-[#282834]">
              <ShieldCheck className="w-5 h-5 text-[#0081c0]" />
            </div>
            <h3 className="font-serif text-[22px] font-normal text-[#2c2c2c]">Transitive Security Audit</h3>
            <p className="text-[15px] text-[#444141] leading-[1.5]">
              Audits access chains connecting public External APIs to Production Vault Master Keys across dynamic node types.
            </p>
            <div className="pt-2 border-t border-[#dee2de] flex items-center justify-between text-[13px] font-mono text-[#0081c0]">
              <span>Security Audit</span>
              <span>Parameterised</span>
            </div>
          </div>
        </div>
      </section>

      {/* Graph Schema Surface Section */}
      <section className="bg-[#ffffff] border border-[#dee2de] rounded-[24px] p-8 space-y-6 shadow-subtle">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dee2de] pb-4">
          <div>
            <h3 className="font-serif text-[27px] font-normal text-[#2c2c2c]">Graph Schema Architecture</h3>
            <p className="text-[15px] text-[#646464]">Labeled Nodes and Typed Relationships in CognoDB</p>
          </div>
          <span className="px-3 py-1 rounded-[8px] bg-[#f9faf7] text-[#2c2c2c] border border-[#dee2de] font-mono text-[13px]">
            openCypher Schema
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
          <div className="bg-[#f9faf7] border border-[#dee2de] p-4 rounded-[12px] space-y-1">
            <Share2 className="w-5 h-5 text-[#41a1cf] mx-auto" />
            <p className="text-[13px] font-medium text-[#171717]">Microservice</p>
            <p className="text-[13px] text-[#646464]">6 Nodes</p>
          </div>
          <div className="bg-[#f9faf7] border border-[#dee2de] p-4 rounded-[12px] space-y-1">
            <Database className="w-5 h-5 text-[#0081c0] mx-auto" />
            <p className="text-[13px] font-medium text-[#171717]">Database</p>
            <p className="text-[13px] text-[#646464]">3 Nodes</p>
          </div>
          <div className="bg-[#f9faf7] border border-[#dee2de] p-4 rounded-[12px] space-y-1">
            <Network className="w-5 h-5 text-[#282834] mx-auto" />
            <p className="text-[13px] font-medium text-[#171717]">Queue</p>
            <p className="text-[13px] text-[#646464]">2 Nodes</p>
          </div>
          <div className="bg-[#f9faf7] border border-[#dee2de] p-4 rounded-[12px] space-y-1">
            <Key className="w-5 h-5 text-[#41a1cf] mx-auto" />
            <p className="text-[13px] font-medium text-[#171717]">SecretVault</p>
            <p className="text-[13px] text-[#646464]">2 Nodes</p>
          </div>
          <div className="bg-[#f9faf7] border border-[#dee2de] p-4 rounded-[12px] space-y-1">
            <ShieldCheck className="w-5 h-5 text-[#282834] mx-auto" />
            <p className="text-[13px] font-medium text-[#171717]">IAMRole</p>
            <p className="text-[13px] text-[#646464]">2 Nodes</p>
          </div>
          <div className="bg-[#f9faf7] border border-[#dee2de] p-4 rounded-[12px] space-y-1">
            <Server className="w-5 h-5 text-[#646464] mx-auto" />
            <p className="text-[13px] font-medium text-[#171717]">ExternalAPI</p>
            <p className="text-[13px] text-[#646464]">2 Nodes</p>
          </div>
        </div>
      </section>
    </div>
  );
}
