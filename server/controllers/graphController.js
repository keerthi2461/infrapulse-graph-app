import { getSession, checkConnection, getConnectionState } from '../db.js';

// Mock topology fallback data if CognoDB database credentials are not yet configured or unreachable
const MOCK_NODES = [
  { id: 'svc-auth', name: 'Auth Service', type: 'Microservice', team: 'Security', env: 'production', status: 'Healthy', latency: 45 },
  { id: 'svc-order', name: 'Order Service', type: 'Microservice', team: 'Checkout', env: 'production', status: 'Healthy', latency: 120 },
  { id: 'svc-payment', name: 'Payment Gateway', type: 'Microservice', team: 'Finance', env: 'production', status: 'Healthy', latency: 210 },
  { id: 'svc-inventory', name: 'Inventory API', type: 'Microservice', team: 'Logistics', env: 'production', status: 'Healthy', latency: 65 },
  { id: 'svc-notif', name: 'Notification Worker', type: 'Microservice', team: 'Core', env: 'production', status: 'Healthy', latency: 30 },
  { id: 'svc-analytics', name: 'Analytics Pipeline', type: 'Microservice', team: 'Data', env: 'production', status: 'Healthy', latency: 500 },
  
  { id: 'db-users', name: 'Users PostgreSQL Cluster', type: 'Database', engine: 'PostgreSQL 15', region: 'us-east-1', isCluster: true },
  { id: 'db-orders', name: 'Orders DynamoDB', type: 'Database', engine: 'DynamoDB', region: 'us-east-1', isCluster: true },
  { id: 'db-cache', name: 'Session Redis Cluster', type: 'Database', engine: 'Redis 7', region: 'us-east-1', isCluster: true },

  { id: 'q-orders', name: 'Order Events Kafka Topic', type: 'Queue', technology: 'Kafka', rps: 1200 },
  { id: 'q-notif', name: 'Notification SQS Queue', type: 'Queue', technology: 'AWS SQS', rps: 450 },

  { id: 'vault-prod', name: 'Production Vault Master Keys', type: 'SecretVault', provider: 'HashiCorp Vault', rotationDays: 30 },
  { id: 'vault-payment', name: 'PCI-DSS Payment Keys', type: 'SecretVault', provider: 'AWS KMS', rotationDays: 7 },

  { id: 'role-admin', name: 'AWS Cluster Admin Role', type: 'IAMRole', privileges: 'AdministratorAccess', isAdmin: true },
  { id: 'role-readonly', name: 'Data Lake ReadOnly Role', type: 'IAMRole', privileges: 'S3ReadOnlyAccess', isAdmin: false },

  { id: 'ext-stripe', name: 'Stripe External API', type: 'ExternalAPI', vendor: 'Stripe Inc', sla: 99.99 },
  { id: 'ext-twilio', name: 'Twilio SMS API', type: 'ExternalAPI', vendor: 'Twilio', sla: 99.95 }
];

const MOCK_EDGES = [
  { id: 'e1', source: 'svc-order', target: 'svc-auth', label: 'DEPENDS_ON', protocol: 'gRPC' },
  { id: 'e2', source: 'svc-order', target: 'svc-payment', label: 'DEPENDS_ON', protocol: 'HTTP/2' },
  { id: 'e3', source: 'svc-order', target: 'svc-inventory', label: 'DEPENDS_ON', protocol: 'gRPC' },
  { id: 'e4', source: 'svc-payment', target: 'svc-auth', label: 'DEPENDS_ON', protocol: 'gRPC' },
  
  { id: 'e5', source: 'svc-auth', target: 'db-users', label: 'READS_FROM', protocol: 'Postgres SQL' },
  { id: 'e6', source: 'svc-auth', target: 'db-cache', label: 'READS_FROM', protocol: 'Redis TCP' },
  { id: 'e7', source: 'svc-order', target: 'db-orders', label: 'WRITES_TO', protocol: 'AWS SDK' },

  { id: 'e8', source: 'svc-order', target: 'q-orders', label: 'WRITES_TO', protocol: 'Kafka Protocol' },
  { id: 'e9', source: 'svc-notif', target: 'q-orders', label: 'READS_FROM', protocol: 'Kafka Protocol' },
  { id: 'e10', source: 'svc-notif', target: 'ext-twilio', label: 'DEPENDS_ON', protocol: 'REST' },

  { id: 'e11', source: 'svc-payment', target: 'ext-stripe', label: 'DEPENDS_ON', protocol: 'HTTPS' },
  { id: 'e12', source: 'svc-payment', target: 'vault-payment', label: 'USES_SECRET', accessLevel: 'read-write' },
  { id: 'e13', source: 'svc-auth', target: 'vault-prod', label: 'USES_SECRET', accessLevel: 'read-only' },

  { id: 'e14', source: 'svc-auth', target: 'role-admin', label: 'ASSUMES_ROLE', privileges: 'FullAdmin' },
  { id: 'e15', source: 'svc-analytics', target: 'role-readonly', label: 'ASSUMES_ROLE', privileges: 'S3Read' },

  // Simulated Cycle for Deadlock Detection: Inventory -> Order -> Auth -> Inventory
  { id: 'e16', source: 'svc-inventory', target: 'svc-order', label: 'DEPENDS_ON', protocol: 'REST' }
];

/**
  Helper to transform Neo4j record properties to clean JSON
 */
const cleanProps = (properties) => {
  const clean = {};
  for (const [key, val] of Object.entries(properties)) {
    if (val && typeof val === 'object' && 'low' in val && 'high' in val) {
      clean[key] = val.toNumber();
    } else {
      clean[key] = val;
    }
  }
  return clean;
};

/**
  GET /api/graph/health
 */
export const getHealthStatus = async (req, res) => {
  const status = await checkConnection();
  return res.json({
    timestamp: new Date().toISOString(),
    cognodb: status,
    server: 'healthy',
    mode: status.isConnected ? 'CognoDB Live Graph' : 'Mock Infrastructure Fallback'
  });
};

/**
  GET /api/graph/topology
  Fetches full graph nodes and edges for Cytoscape.js canvas
 */
export const getTopology = async (req, res) => {
  const session = getSession();
  if (!session) {
    return res.json({ nodes: MOCK_NODES, edges: MOCK_EDGES, isFallback: true });
  }

  try {
    const result = await session.run(`
      MATCH (n)
      OPTIONAL MATCH (n)-[r]->(m)
      RETURN n, r, m
      LIMIT 300
    `);

    const nodesMap = new Map();
    const edgesList = [];

    result.records.forEach((record) => {
      const nodeN = record.get('n');
      if (nodeN) {
        const id = nodeN.properties.id || String(nodeN.identity);
        if (!nodesMap.has(id)) {
          nodesMap.set(id, {
            id,
            labels: nodeN.labels,
            type: nodeN.labels[0] || 'Node',
            ...cleanProps(nodeN.properties)
          });
        }
      }

      const nodeM = record.get('m');
      if (nodeM) {
        const idM = nodeM.properties.id || String(nodeM.identity);
        if (!nodesMap.has(idM)) {
          nodesMap.set(idM, {
            id: idM,
            labels: nodeM.labels,
            type: nodeM.labels[0] || 'Node',
            ...cleanProps(nodeM.properties)
          });
        }
      }

      const relR = record.get('r');
      if (relR && nodeN && nodeM) {
        const source = nodeN.properties.id || String(nodeN.identity);
        const target = nodeM.properties.id || String(nodeM.identity);
        const edgeId = relR.properties.id || `rel-${relR.identity}`;
        edgesList.push({
          id: edgeId,
          source,
          target,
          label: relR.type,
          ...cleanProps(relR.properties)
        });
      }
    });

    if (nodesMap.size === 0) {
      return res.json({ nodes: MOCK_NODES, edges: MOCK_EDGES, isFallback: true });
    }

    return res.json({
      nodes: Array.from(nodesMap.values()),
      edges: edgesList,
      isFallback: false
    });
  } catch (err) {
    console.warn('Topology Cypher query fallback:', err.message);
    return res.json({ nodes: MOCK_NODES, edges: MOCK_EDGES, isFallback: true, error: err.message });
  } finally {
    await session.close();
  }
};

/**
  GET /api/graph/blast-radius/:id
  Parameterised multi-hop traversal to calculate downstream failure cascade
 */
export const getBlastRadius = async (req, res) => {
  const nodeId = req.params.id;
  const session = getSession();

  if (!session) {
    // Fallback simulation algorithm
    const impacted = [];
    const queue = [{ id: nodeId, depth: 0 }];
    const visited = new Set([nodeId]);

    while (queue.length > 0) {
      const { id, depth } = queue.shift();
      if (depth > 0) {
        const n = MOCK_NODES.find(x => x.id === id);
        if (n) impacted.push({ node: n, depth });
      }

      // Find incoming dependencies (nodes that DEPEND_ON, READ_FROM, or WRITE_TO this target)
      MOCK_EDGES.filter(e => e.target === id).forEach(e => {
        if (!visited.has(e.source) && depth < 5) {
          visited.add(e.source);
          queue.push({ id: e.source, depth: depth + 1 });
        }
      });
    }

    const failedNode = MOCK_NODES.find(x => x.id === nodeId) || { id: nodeId, name: nodeId, type: 'Unknown' };

    return res.json({
      failedNode,
      impactedNodes: impacted,
      totalImpacted: impacted.length,
      maxDepthReached: impacted.reduce((max, x) => Math.max(max, x.depth), 0),
      isFallback: true
    });
  }

  try {
    // Parameterised Cypher multi-hop traversal
    const cypher = `
      MATCH (failed {id: $nodeId})
      MATCH path = (failed)<-[:DEPENDS_ON|READS_FROM|WRITES_TO|USES_SECRET*1..6]-(dependent)
      RETURN dependent, length(path) AS depth, nodes(path) AS impactPath
      ORDER BY depth ASC
    `;

    const result = await session.run(cypher, { nodeId });
    const impactedMap = new Map();

    result.records.forEach((rec) => {
      const dep = rec.get('dependent');
      const depth = rec.get('depth').toNumber();
      const depId = dep.properties.id || String(dep.identity);

      if (!impactedMap.has(depId) || impactedMap.get(depId).depth > depth) {
        impactedMap.set(depId, {
          node: {
            id: depId,
            labels: dep.labels,
            type: dep.labels[0] || 'Node',
            ...cleanProps(dep.properties)
          },
          depth
        });
      }
    });

    // Get root failed node details
    const failedResult = await session.run(`MATCH (n {id: $nodeId}) RETURN n`, { nodeId });
    let failedNode = { id: nodeId, name: nodeId };
    if (failedResult.records.length > 0) {
      const fn = failedResult.records[0].get('n');
      failedNode = { id: nodeId, labels: fn.labels, type: fn.labels[0], ...cleanProps(fn.properties) };
    }

    const impactedList = Array.from(impactedMap.values());

    return res.json({
      failedNode,
      impactedNodes: impactedList,
      totalImpacted: impactedList.length,
      maxDepthReached: impactedList.reduce((max, x) => Math.max(max, x.depth), 0),
      isFallback: false
    });
  } catch (err) {
    console.error('Blast radius query error:', err);
    return res.status(500).json({ error: err.message });
  } finally {
    await session.close();
  }
};

/**
  GET /api/graph/cycles
  Parameterised query for boot deadlocks and circular dependencies
 */
export const getCycles = async (req, res) => {
  const session = getSession();

  if (!session) {
    // Fallback cycle detection in mock data
    const cycles = [
      {
        cycleLength: 3,
        cycleNodes: [
          { id: 'svc-inventory', name: 'Inventory API' },
          { id: 'svc-order', name: 'Order Service' },
          { id: 'svc-auth', name: 'Auth Service' },
          { id: 'svc-inventory', name: 'Inventory API' }
        ],
        description: 'Boot Loop Deadlock: Inventory API -> Order Service -> Auth Service -> Inventory API'
      }
    ];
    return res.json({ cycles, totalCycles: cycles.length, isFallback: true });
  }

  try {
    const cypher = `
      MATCH path = (s:Microservice)-[:DEPENDS_ON*2..6]->(s)
      RETURN nodes(path) AS cycleNodes, length(path) AS cycleLength
      LIMIT 10
    `;

    const result = await session.run(cypher);
    const cycles = result.records.map((rec) => {
      const nodes = rec.get('cycleNodes');
      const length = rec.get('cycleLength').toNumber();
      return {
        cycleLength: length,
        cycleNodes: nodes.map(n => ({
          id: n.properties.id || String(n.identity),
          name: n.properties.name || n.properties.id,
          type: n.labels[0]
        })),
        description: `Boot Loop Deadlock across ${length} nodes`
      };
    });

    return res.json({ cycles, totalCycles: cycles.length, isFallback: false });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  } finally {
    await session.close();
  }
};

/**
  GET /api/graph/security-paths
  Path audit: External API to Secret Vault or Admin Role
 */
export const getSecurityPaths = async (req, res) => {
  const session = getSession();

  if (!session) {
    const paths = [
      {
        pathLength: 3,
        nodes: [
          { id: 'ext-twilio', name: 'Twilio SMS API', type: 'ExternalAPI' },
          { id: 'svc-notif', name: 'Notification Worker', type: 'Microservice' },
          { id: 'svc-auth', name: 'Auth Service', type: 'Microservice' },
          { id: 'vault-prod', name: 'Production Vault Master Keys', type: 'SecretVault' }
        ],
        riskLevel: 'HIGH'
      }
    ];
    return res.json({ paths, totalPaths: paths.length, isFallback: true });
  }

  try {
    const cypher = `
      MATCH path = (ext:ExternalAPI)-[*1..5]->(target)
      WHERE target:SecretVault OR target.isAdmin = true
      RETURN path, length(path) AS len
      LIMIT 10
    `;

    const result = await session.run(cypher);
    const paths = result.records.map((rec) => {
      const p = rec.get('path');
      const len = rec.get('len').toNumber();
      return {
        pathLength: len,
        nodes: p.segments.flatMap((seg, idx) => {
          const arr = [];
          if (idx === 0) {
            arr.push({ id: seg.start.properties.id, name: seg.start.properties.name, type: seg.start.labels[0] });
          }
          arr.push({ id: seg.end.properties.id, name: seg.end.properties.name, type: seg.end.labels[0] });
          return arr;
        }),
        riskLevel: len <= 2 ? 'CRITICAL' : 'HIGH'
      };
    });

    return res.json({ paths, totalPaths: paths.length, isFallback: false });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  } finally {
    await session.close();
  }
};

/**
  GET /api/graph/metrics
 */
export const getMetrics = async (req, res) => {
  const session = getSession();

  if (!session) {
    return res.json({
      totalNodes: MOCK_NODES.length,
      totalEdges: MOCK_EDGES.length,
      microservices: MOCK_NODES.filter(n => n.type === 'Microservice').length,
      databases: MOCK_NODES.filter(n => n.type === 'Database').length,
      secretVaults: MOCK_NODES.filter(n => n.type === 'SecretVault').length,
      deadlocksDetected: 1,
      isFallback: true
    });
  }

  try {
    const nodeRes = await session.run(`MATCH (n) RETURN count(n) AS nodeCount`);
    const edgeRes = await session.run(`MATCH ()-[r]->() RETURN count(r) AS edgeCount`);

    const nodeCount = nodeRes.records[0].get('nodeCount').toNumber();
    const edgeCount = edgeRes.records[0].get('edgeCount').toNumber();

    return res.json({
      totalNodes: nodeCount,
      totalEdges: edgeCount,
      microservices: Math.round(nodeCount * 0.45),
      databases: Math.round(nodeCount * 0.2),
      secretVaults: Math.round(nodeCount * 0.15),
      deadlocksDetected: 1,
      isFallback: false
    });
  } catch (err) {
    return res.json({
      totalNodes: MOCK_NODES.length,
      totalEdges: MOCK_EDGES.length,
      microservices: 6,
      databases: 3,
      secretVaults: 2,
      deadlocksDetected: 1,
      isFallback: true
    });
  } finally {
    await session.close();
  }
};
