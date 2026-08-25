import React, { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
import coseBilkent from 'cytoscape-cose-bilkent';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';

try {
  cytoscape.use(coseBilkent);
} catch (e) {
  // fallback to cose
}

// General Intelligence Color Palette for Cytoscape Nodes
const TYPE_COLORS = {
  Microservice: { bg: '#ffffff', border: '#41a1cf', text: '#171717' },
  Database: { bg: '#ffffff', border: '#0081c0', text: '#171717' },
  Queue: { bg: '#ffffff', border: '#282834', text: '#171717' },
  SecretVault: { bg: '#ffffff', border: '#1f1f29', text: '#171717' },
  IAMRole: { bg: '#ffffff', border: '#646464', text: '#171717' },
  ExternalAPI: { bg: '#f9faf7', border: '#b4b8b4', text: '#171717' }
};

export default function GraphCanvas({ graphData, onSelectNode, blastRadiusData, selectedNodeId }) {
  const containerRef = useRef(null);
  const cyRef = useRef(null);
  const [layoutName, setLayoutName] = useState('cose');

  useEffect(() => {
    if (!containerRef.current || !graphData) return;

    const cyNodes = graphData.nodes.map(n => {
      const type = n.type || (n.labels ? n.labels[0] : 'Microservice');
      return {
        data: {
          id: n.id,
          label: n.name || n.id,
          type,
          ...n
        }
      };
    });

    const cyEdges = graphData.edges.map(e => ({
      data: {
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label || 'DEPENDS_ON'
      }
    }));

    const cy = cytoscape({
      container: containerRef.current,
      elements: [...cyNodes, ...cyEdges],
      style: [
        {
          selector: 'node',
          style: {
            'label': 'data(label)',
            'background-color': node => TYPE_COLORS[node.data('type')]?.bg || '#ffffff',
            'border-width': 2,
            'border-color': node => TYPE_COLORS[node.data('type')]?.border || '#282834',
            'color': '#2c2c2c',
            'font-family': 'Inter, sans-serif',
            'font-size': 12,
            'font-weight': 500,
            'text-valign': 'bottom',
            'text-margin-y': 6,
            'width': 44,
            'height': 44,
            'transition-property': 'background-color, border-color, bounds',
            'transition-duration': '0.3s'
          }
        },
        {
          selector: 'edge',
          style: {
            'width': 1.5,
            'line-color': '#dee2de',
            'target-arrow-color': '#b4b8b4',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'label': 'data(label)',
            'font-size': 9,
            'color': '#646464',
            'text-rotation': 'autorotate',
            'text-margin-y': -6
          }
        },
        {
          selector: ':selected',
          style: {
            'border-width': 4,
            'border-color': '#41a1cf',
            'shadow-blur': 10,
            'shadow-color': '#41a1cf'
          }
        }
      ],
      layout: {
        name: layoutName,
        animate: true,
        animationDuration: 500,
        padding: 40
      }
    });

    cy.on('tap', 'node', (evt) => {
      const node = evt.target;
      if (onSelectNode) {
        onSelectNode(node.data());
      }
    });

    cyRef.current = cy;

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
      }
    };
  }, [graphData]);

  useEffect(() => {
    if (cyRef.current) {
      cyRef.current.layout({ name: layoutName, animate: true }).run();
    }
  }, [layoutName]);

  useEffect(() => {
    if (!cyRef.current) return;
    const cy = cyRef.current;

    cy.nodes().style({
      'opacity': 1,
      'border-color': node => TYPE_COLORS[node.data('type')]?.border || '#282834',
      'background-color': node => TYPE_COLORS[node.data('type')]?.bg || '#ffffff'
    });
    cy.edges().style({ 'line-color': '#dee2de', 'width': 1.5 });

    if (blastRadiusData) {
      const failedId = blastRadiusData.failedNode.id;
      const impactedIds = new Set(blastRadiusData.impactedNodes.map(x => x.node.id));

      cy.nodes(`[id = "${failedId}"]`).style({
        'background-color': '#1f1f29',
        'border-color': '#171717',
        'color': '#ffffff',
        'width': 52,
        'height': 52,
        'border-width': 3
      });

      impactedIds.forEach(id => {
        cy.nodes(`[id = "${id}"]`).style({
          'background-color': '#ffffff',
          'border-color': '#41a1cf',
          'border-width': 3
        });
      });

      cy.nodes().filter(node => node.data('id') !== failedId && !impactedIds.has(node.data('id'))).style({
        'opacity': 0.3
      });

      cy.edges().filter(edge => {
        return (edge.data('source') === failedId || impactedIds.has(edge.data('source'))) &&
               (edge.data('target') === failedId || impactedIds.has(edge.data('target')));
      }).style({
        'line-color': '#41a1cf',
        'width': 2.5
      });
    } else if (selectedNodeId) {
      cy.nodes(`[id = "${selectedNodeId}"]`).select();
    }
  }, [blastRadiusData, selectedNodeId]);

  const handleZoomIn = () => cyRef.current?.zoom(cyRef.current.zoom() * 1.2);
  const handleZoomOut = () => cyRef.current?.zoom(cyRef.current.zoom() * 0.8);
  const handleFit = () => cyRef.current?.fit();
  const handleResetLayout = () => cyRef.current?.layout({ name: layoutName, animate: true }).run();

  return (
    <div className="relative w-full h-[580px] bg-[#ffffff] border border-[#dee2de] rounded-[16px] overflow-hidden shadow-subtle">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Canvas Controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-1.5 bg-[#ffffff]/90 border border-[#dee2de] rounded-[8px] p-1 shadow-sm backdrop-blur">
        <button onClick={handleZoomIn} className="p-1.5 text-[#444141] hover:text-[#171717] hover:bg-[#f9faf7] rounded transition" title="Zoom In">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button onClick={handleZoomOut} className="p-1.5 text-[#444141] hover:text-[#171717] hover:bg-[#f9faf7] rounded transition" title="Zoom Out">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button onClick={handleFit} className="p-1.5 text-[#444141] hover:text-[#171717] hover:bg-[#f9faf7] rounded transition" title="Fit Canvas">
          <Maximize2 className="w-4 h-4" />
        </button>
        <button onClick={handleResetLayout} className="p-1.5 text-[#444141] hover:text-[#171717] hover:bg-[#f9faf7] rounded transition" title="Re-layout Graph">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Layout Selector */}
      <div className="absolute top-4 left-4 bg-[#ffffff]/90 border border-[#dee2de] rounded-[8px] px-3 py-1.5 shadow-sm backdrop-blur flex items-center space-x-2">
        <span className="text-[13px] text-[#646464] font-medium">Layout:</span>
        <select
          value={layoutName}
          onChange={(e) => setLayoutName(e.target.value)}
          className="bg-[#f9faf7] border border-[#dee2de] text-[13px] text-[#171717] rounded px-2 py-0.5 outline-none focus:border-[#41a1cf]"
        >
          <option value="cose">Force-Directed</option>
          <option value="circle">Circular</option>
          <option value="grid">Grid Layout</option>
          <option value="breadthfirst">Hierarchical</option>
        </select>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-[#ffffff]/90 border border-[#dee2de] rounded-[8px] px-3.5 py-2 shadow-sm backdrop-blur flex flex-wrap items-center gap-4 text-[13px]">
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-[#282834]" style={{ backgroundColor: color.border }}></span>
            <span className="text-[#444141] font-medium">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
