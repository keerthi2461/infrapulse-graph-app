import React, { useState, useEffect } from 'react';
import Header from './components/Header.jsx';
import MetricsCards from './components/MetricsCards.jsx';
import LandingPage from './components/LandingPage.jsx';
import GraphCanvas from './components/GraphCanvas.jsx';
import BlastRadiusPanel from './components/BlastRadiusPanel.jsx';
import CycleDetectorPanel from './components/CycleDetectorPanel.jsx';
import SecurityPathPanel from './components/SecurityPathPanel.jsx';
import QueryWorkbench from './components/QueryWorkbench.jsx';
import NodeDetailsModal from './components/NodeDetailsModal.jsx';

import {
  fetchHealth,
  fetchTopology,
  fetchBlastRadius,
  fetchCycles,
  fetchSecurityPaths,
  fetchMetrics
} from './api.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('landing');
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [cyclesData, setCyclesData] = useState(null);
  const [securityData, setSecurityData] = useState(null);
  const [blastRadiusData, setBlastRadiusData] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [health, topo, cyc, sec, met] = await Promise.all([
        fetchHealth().catch(e => null),
        fetchTopology().catch(e => null),
        fetchCycles().catch(e => null),
        fetchSecurityPaths().catch(e => null),
        fetchMetrics().catch(e => null)
      ]);

      setConnectionStatus(health);
      setGraphData(topo);
      setCyclesData(cyc);
      setSecurityData(sec);
      setMetrics(met);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleRunSimulation = async (nodeId) => {
    try {
      const data = await fetchBlastRadius(nodeId);
      setBlastRadiusData(data);
    } catch (err) {
      console.error('Blast radius simulation error:', err);
    }
  };

  const handleClearSimulation = () => {
    setBlastRadiusData(null);
  };

  const handleSelectNode = (nodeData) => {
    setSelectedNode(nodeData);
  };

  return (
    <div className="min-h-screen bg-[#fefffc] text-[#171717] flex flex-col font-sans">
      {/* Header Navigation Bar */}
      <Header
        connectionStatus={connectionStatus}
        onRefresh={loadAllData}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Render Metrics Cards on inner dashboard pages (not on Home page) */}
        {activeTab !== 'landing' && <MetricsCards metrics={metrics} />}

        {/* Tab 0: Home / Landing Page */}
        {activeTab === 'landing' && (
          <LandingPage
            setActiveTab={setActiveTab}
            metrics={metrics}
            connectionStatus={connectionStatus}
          />
        )}

        {/* Tab 1: Graph Canvas */}
        {activeTab === 'topology' && (
          <div className="space-y-6">
            <div className="bg-[#ffffff] border border-[#dee2de] rounded-[16px] p-5 flex flex-wrap items-center justify-between gap-4 shadow-subtle">
              <div>
                <h2 className="font-serif text-[27px] font-normal text-[#2c2c2c]">Live Infrastructure Graph Canvas</h2>
                <p className="text-[15px] text-[#646464]">Click any node to inspect properties or trigger an outage cascade.</p>
              </div>
              {graphData?.isFallback && (
                <span className="text-[13px] px-3 py-1 rounded-[8px] bg-[#f9faf7] text-[#444141] border border-[#dee2de] font-mono">
                  Seed Topology Preview
                </span>
              )}
            </div>

            {loading ? (
              <div className="w-full h-[500px] bg-[#ffffff] border border-[#dee2de] rounded-[16px] flex items-center justify-center shadow-subtle">
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-8 h-8 border-4 border-[#41a1cf] border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-[14px] text-[#646464] font-mono">Loading CognoDB openCypher Graph...</p>
                </div>
              </div>
            ) : (
              <GraphCanvas
                graphData={graphData}
                onSelectNode={handleSelectNode}
                blastRadiusData={blastRadiusData}
                selectedNodeId={selectedNode?.id}
              />
            )}

            {/* Cycle Deadlocks & Security Path Audit */}
            <CycleDetectorPanel cyclesData={cyclesData} />
            <SecurityPathPanel securityData={securityData} />
          </div>
        )}

        {/* Tab 2: Outage & Blast Radius Simulator */}
        {activeTab === 'blast-radius' && (
          <div className="space-y-6">
            <BlastRadiusPanel
              nodes={graphData?.nodes || []}
              onRunSimulation={handleRunSimulation}
              blastData={blastRadiusData}
              onClearSimulation={handleClearSimulation}
            />

            <GraphCanvas
              graphData={graphData}
              onSelectNode={handleSelectNode}
              blastRadiusData={blastRadiusData}
              selectedNodeId={selectedNode?.id}
            />
          </div>
        )}

        {/* Tab 3: Cypher Workbench */}
        {activeTab === 'query-workbench' && (
          <div className="space-y-6">
            <QueryWorkbench connectionStatus={connectionStatus} />
          </div>
        )}
      </main>

      {/* Node Inspector Modal */}
      <NodeDetailsModal
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
        onSimulateOutage={(id) => {
          setSelectedNode(null);
          setActiveTab('blast-radius');
          handleRunSimulation(id);
        }}
      />

      {/* Footer */}
      <footer className="border-t border-[#dee2de] py-6 text-center text-[13px] text-[#646464] font-sans mt-12 bg-[#ffffff]">
        InfraPulse Graph Database Application • CognoDB openCypher • Wexa AI Assignment
      </footer>
    </div>
  );
}
