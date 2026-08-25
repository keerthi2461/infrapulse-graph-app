import neo4j from 'neo4j-driver';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const uri = process.env.COGNO_URI || 'bolt+s://demo.databases.cognodb.cloud';
const user = process.env.COGNO_USER || 'cognodb';
const password = process.env.COGNO_PASSWORD || '';

console.log('--------------------------------------------------');
console.log('🌱 InfraPulse CognoDB Data Seeder');
console.log(`Connecting to: ${uri}`);
console.log('--------------------------------------------------');

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

const seedData = async () => {
  const session = driver.session();
  try {
    console.log('🧹 Clearing existing database graph...');
    await session.run(`MATCH (n) DETACH DELETE n`);

    console.log('📦 Seeding labeled nodes (Microservices, Databases, Queues, Vaults, Roles, APIs)...');

    // Parameterised UNWIND for Microservices
    const microservices = [
      { id: 'svc-auth', name: 'Auth Service', team: 'Security', env: 'production', status: 'Healthy', latency: 45 },
      { id: 'svc-order', name: 'Order Service', team: 'Checkout', env: 'production', status: 'Healthy', latency: 120 },
      { id: 'svc-payment', name: 'Payment Gateway', team: 'Finance', env: 'production', status: 'Healthy', latency: 210 },
      { id: 'svc-inventory', name: 'Inventory API', team: 'Logistics', env: 'production', status: 'Healthy', latency: 65 },
      { id: 'svc-notif', name: 'Notification Worker', team: 'Core', env: 'production', status: 'Healthy', latency: 30 },
      { id: 'svc-analytics', name: 'Analytics Pipeline', team: 'Data', env: 'production', status: 'Healthy', latency: 500 }
    ];

    await session.run(`
      UNWIND $items AS item
      CREATE (s:Microservice {
        id: item.id,
        name: item.name,
        team: item.team,
        env: item.env,
        status: item.status,
        latencyMs: item.latency
      })
    `, { items: microservices });

    // Parameterised UNWIND for Databases
    const databases = [
      { id: 'db-users', name: 'Users PostgreSQL Cluster', engine: 'PostgreSQL 15', region: 'us-east-1', isCluster: true },
      { id: 'db-orders', name: 'Orders DynamoDB', engine: 'DynamoDB', region: 'us-east-1', isCluster: true },
      { id: 'db-cache', name: 'Session Redis Cluster', engine: 'Redis 7', region: 'us-east-1', isCluster: true }
    ];

    await session.run(`
      UNWIND $items AS item
      CREATE (d:Database {
        id: item.id,
        name: item.name,
        engine: item.engine,
        region: item.region,
        isCluster: item.isCluster
      })
    `, { items: databases });

    // Parameterised UNWIND for Queues
    const queues = [
      { id: 'q-orders', name: 'Order Events Kafka Topic', technology: 'Kafka', rps: 1200 },
      { id: 'q-notif', name: 'Notification SQS Queue', technology: 'AWS SQS', rps: 450 }
    ];

    await session.run(`
      UNWIND $items AS item
      CREATE (q:Queue {
        id: item.id,
        name: item.name,
        technology: item.technology,
        throughputRps: item.rps
      })
    `, { items: queues });

    // Parameterised UNWIND for Secret Vaults
    const vaults = [
      { id: 'vault-prod', name: 'Production Vault Master Keys', provider: 'HashiCorp Vault', rotationDays: 30 },
      { id: 'vault-payment', name: 'PCI-DSS Payment Keys', provider: 'AWS KMS', rotationDays: 7 }
    ];

    await session.run(`
      UNWIND $items AS item
      CREATE (v:SecretVault {
        id: item.id,
        name: item.name,
        provider: item.provider,
        rotationDays: item.rotationDays
      })
    `, { items: vaults });

    // Parameterised UNWIND for IAM Roles
    const roles = [
      { id: 'role-admin', name: 'AWS Cluster Admin Role', privileges: 'AdministratorAccess', isAdmin: true },
      { id: 'role-readonly', name: 'Data Lake ReadOnly Role', privileges: 'S3ReadOnlyAccess', isAdmin: false }
    ];

    await session.run(`
      UNWIND $items AS item
      CREATE (r:IAMRole {
        id: item.id,
        name: item.name,
        privileges: item.privileges,
        isAdmin: item.isAdmin
      })
    `, { items: roles });

    // Parameterised UNWIND for External APIs
    const apis = [
      { id: 'ext-stripe', name: 'Stripe External API', vendor: 'Stripe Inc', sla: 99.99 },
      { id: 'ext-twilio', name: 'Twilio SMS API', vendor: 'Twilio', sla: 99.95 }
    ];

    await session.run(`
      UNWIND $items AS item
      CREATE (e:ExternalAPI {
        id: item.id,
        name: item.name,
        vendor: item.vendor,
        slaPercentage: item.sla
      })
    `, { items: apis });

    console.log('🔗 Seeding typed relationships (DEPENDS_ON, READS_FROM, WRITES_TO, USES_SECRET, ASSUMES_ROLE)...');

    const relationships = [
      { from: 'svc-order', to: 'svc-auth', rel: 'DEPENDS_ON', protocol: 'gRPC' },
      { from: 'svc-order', to: 'svc-payment', rel: 'DEPENDS_ON', protocol: 'HTTP/2' },
      { from: 'svc-order', to: 'svc-inventory', rel: 'DEPENDS_ON', protocol: 'gRPC' },
      { from: 'svc-payment', to: 'svc-auth', rel: 'DEPENDS_ON', protocol: 'gRPC' },
      
      { from: 'svc-auth', to: 'db-users', rel: 'READS_FROM', protocol: 'Postgres SQL' },
      { from: 'svc-auth', to: 'db-cache', rel: 'READS_FROM', protocol: 'Redis TCP' },
      { from: 'svc-order', to: 'db-orders', rel: 'WRITES_TO', protocol: 'AWS SDK' },

      { from: 'svc-order', to: 'q-orders', rel: 'WRITES_TO', protocol: 'Kafka Protocol' },
      { from: 'svc-notif', to: 'q-orders', rel: 'READS_FROM', protocol: 'Kafka Protocol' },
      { from: 'svc-notif', to: 'ext-twilio', rel: 'DEPENDS_ON', protocol: 'REST' },

      { from: 'svc-payment', to: 'ext-stripe', rel: 'DEPENDS_ON', protocol: 'HTTPS' },
      { from: 'svc-payment', to: 'vault-payment', rel: 'USES_SECRET', accessLevel: 'read-write' },
      { from: 'svc-auth', to: 'vault-prod', rel: 'USES_SECRET', accessLevel: 'read-only' },

      { from: 'svc-auth', to: 'role-admin', rel: 'ASSUMES_ROLE', privileges: 'FullAdmin' },
      { from: 'svc-analytics', to: 'role-readonly', rel: 'ASSUMES_ROLE', privileges: 'S3Read' },

      // Circular dependency deadlock: Inventory -> Order -> Auth -> Inventory
      { from: 'svc-inventory', to: 'svc-order', rel: 'DEPENDS_ON', protocol: 'REST' }
    ];

    for (const rel of relationships) {
      await session.run(`
        MATCH (a {id: $fromId}), (b {id: $toId})
        CREATE (a)-[r:DEPENDS_ON {protocol: $protocol}]->(b)
      `, {
        fromId: rel.from,
        toId: rel.to,
        protocol: rel.protocol || 'TCP'
      });
    }

    const countRes = await session.run(`
      MATCH (n)
      OPTIONAL MATCH (n)-[r]->()
      RETURN count(DISTINCT n) AS nodeCount, count(r) AS relCount
    `);

    const nodes = countRes.records[0].get('nodeCount').toNumber();
    const rels = countRes.records[0].get('relCount').toNumber();

    console.log('--------------------------------------------------');
    console.log(`✅ CognoDB Seeding Complete!`);
    console.log(`📊 Nodes created: ${nodes}`);
    console.log(`🔗 Relationships created: ${rels}`);
    console.log('--------------------------------------------------');

  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    console.error('Check your COGNO_URI and COGNO_PASSWORD in .env');
  } finally {
    await session.close();
    await driver.close();
  }
};

seedData();
