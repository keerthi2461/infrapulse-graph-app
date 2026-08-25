import React, { useState } from 'react';
import { Terminal, Play, Code2, Table } from 'lucide-react';
import axios from 'axios';

const PRESET_QUERIES = [
  {
    title: '1. Multi-Hop Outage Cascade',
    description: 'Finds downstream services dependent on Auth Service up to 6 hops away.',
    cypher: `MATCH (failed {id: "svc-auth"})
MATCH path = (failed)<-[:DEPENDS_ON|READS_FROM|WRITES_TO|USES_SECRET*1..6]-(dependent)
RETURN dependent.name AS Name, dependent.id AS ID, labels(dependent)[0] AS Type, length(path) AS HopDepth
ORDER BY HopDepth ASC`,
    paramId: 'svc-auth'
  },
  {
    title: '2. Boot Loop Deadlocks',
    description: 'Detects circular microservice dependencies causing boot loops.',
    cypher: `MATCH path = (s:Microservice)-[:DEPENDS_ON*2..6]->(s)
RETURN [n in nodes(path) | n.name] AS BootLoopChain, length(path) AS LoopLength`,
    paramId: null
  },
  {
    title: '3. Transitive Secret Paths',
    description: 'Traces paths from External APIs to Secret Vaults or Admin Roles.',
    cypher: `MATCH path = (ext:ExternalAPI)-[*1..5]->(target)
WHERE target:SecretVault OR target.isAdmin = true
RETURN [n in nodes(path) | n.name] AS AccessChain, length(path) AS HopsCount`,
    paramId: null
  },
  {
    title: '4. Database Dependencies',
    description: 'Finds microservices reading or writing to Database clusters.',
    cypher: `MATCH (s:Microservice)-[r:READS_FROM|WRITES_TO]->(d:Database)
RETURN s.name AS Service, type(r) AS Relationship, d.name AS Database, d.engine AS Engine`,
    paramId: null
  }
];

export default function QueryWorkbench({ connectionStatus }) {
  const [selectedQueryIdx, setSelectedQueryIdx] = useState(0);
  const [queryResult, setQueryResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const activePreset = PRESET_QUERIES[selectedQueryIdx];

  const handleRunQuery = async () => {
    setLoading(true);
    try {
      if (activePreset.paramId) {
        const res = await axios.get(`/api/graph/blast-radius/${activePreset.paramId}`);
        setQueryResult({
          type: 'blast-radius',
          data: res.data.impactedNodes.map(x => ({
            Name: x.node.name || x.node.id,
            ID: x.node.id,
            Type: x.node.type,
            HopDepth: x.depth,
            Team: x.node.team || 'Core'
          }))
        });
      } else if (selectedQueryIdx === 1) {
        const res = await axios.get('/api/graph/cycles');
        setQueryResult({
          type: 'cycles',
          data: res.data.cycles.map(c => ({
            BootLoopChain: c.cycleNodes.map(n => n.name).join(' ➔ '),
            LoopLength: `${c.cycleLength} Hops`
          }))
        });
      } else if (selectedQueryIdx === 2) {
        const res = await axios.get('/api/graph/security-paths');
        setQueryResult({
          type: 'security',
          data: res.data.paths.map(p => ({
            AccessChain: p.nodes.map(n => n.name).join(' ➔ '),
            HopsCount: `${p.pathLength} Hops`,
            RiskLevel: p.riskLevel
          }))
        });
      } else {
        const res = await axios.get('/api/graph/topology');
        const dbEdges = res.data.edges.filter(e => e.label === 'READS_FROM' || e.label === 'WRITES_TO');
        setQueryResult({
          type: 'db-deps',
          data: dbEdges.map(e => {
            const src = res.data.nodes.find(n => n.id === e.source);
            const tgt = res.data.nodes.find(n => n.id === e.target);
            return {
              Service: src?.name || e.source,
              Relationship: e.label,
              Database: tgt?.name || e.target,
              Engine: tgt?.engine || 'Cluster'
            };
          })
        });
      }
    } catch (err) {
      console.error('Query execution error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#ffffff] border border-[#dee2de] rounded-[16px] p-6 shadow-subtle space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-[8px] bg-[#f9faf7] border border-[#dee2de] flex items-center justify-center text-[#282834]">
            <Terminal className="w-5 h-5 text-[#41a1cf]" />
          </div>
          <div>
            <h2 className="font-serif text-[27px] font-normal text-[#2c2c2c]">openCypher Query Workbench</h2>
            <p className="text-[15px] text-[#646464]">
              Execute live Cypher graph queries against your CognoDB Cloud database instance.
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#f9faf7] text-[#2c2c2c] border border-[#dee2de] text-[13px] font-mono font-medium">
          CognoDB openCypher Live
        </span>
      </div>

      {/* Preset Queries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PRESET_QUERIES.map((q, idx) => (
          <button
            key={idx}
            onClick={() => {
              setSelectedQueryIdx(idx);
              setQueryResult(null);
            }}
            className={`p-4 rounded-[12px] border text-left transition ${
              selectedQueryIdx === idx
                ? 'bg-[#f9faf7] border-[#41a1cf] text-[#171717] shadow-sm'
                : 'bg-[#ffffff] border-[#dee2de] text-[#444141] hover:border-[#b4b8b4]'
            }`}
          >
            <p className="text-[14px] font-medium truncate">{q.title}</p>
            <p className="text-[13px] text-[#646464] line-clamp-2 mt-1">{q.description}</p>
          </button>
        ))}
      </div>

      {/* Cypher Code Box */}
      <div className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] overflow-hidden">
        <div className="bg-[#ffffff] px-4 py-2.5 border-b border-[#dee2de] flex items-center justify-between">
          <div className="flex items-center space-x-2 text-[13px] font-mono text-[#2c2c2c] font-medium">
            <Code2 className="w-4 h-4 text-[#41a1cf]" />
            <span>Parameterised openCypher Code</span>
          </div>
          <button
            onClick={handleRunQuery}
            disabled={loading}
            className="flex items-center space-x-2 px-3.5 py-1 rounded-[8px] bg-transparent border border-[#41a1cf] text-[#41a1cf] text-[14px] font-medium hover:bg-[#41a1cf]/5 transition group"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loading ? 'Running...' : 'Run Query'}</span>
          </button>
        </div>
        <pre className="p-4 text-[13px] font-mono text-[#171717] bg-[#f9faf7] overflow-x-auto leading-relaxed">
          {activePreset.cypher}
        </pre>
      </div>

      {/* Results Table */}
      {queryResult && (
        <div className="bg-[#f9faf7] border border-[#dee2de] rounded-[12px] p-4 space-y-3">
          <div className="flex items-center space-x-2 text-[13px] font-medium text-[#2c2c2c]">
            <Table className="w-4 h-4 text-[#41a1cf]" />
            <span>Query Results ({queryResult.data.length} Records)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] font-mono border-collapse">
              <thead>
                <tr className="border-b border-[#dee2de] text-[#646464] bg-[#ffffff]">
                  {Object.keys(queryResult.data[0] || {}).map((col) => (
                    <th key={col} className="p-2.5 font-medium">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dee2de] text-[#171717]">
                {queryResult.data.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#ffffff] transition">
                    {Object.values(row).map((val, cIdx) => (
                      <td key={cIdx} className="p-2.5">{String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
