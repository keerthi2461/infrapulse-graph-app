# ⚡ InfraPulse — Cloud Infrastructure Blast Radius & Dependency Graph Analyzer

> **Wexa AI Take-Home Assignment Submission**  
> **Database Layer:** CognoDB Cloud (openCypher over Bolt protocol `bolt+s://`) via official `neo4j-driver`  
> **Full Stack:** MERN Architecture — Node.js, Express, React (Vite), Tailwind CSS, Cytoscape.js

---

## 🌐 1. Use Case Overview

**InfraPulse** is a full-stack graph database application built to solve a critical engineering problem in modern cloud infrastructure: **Cascading Microservice Outage Simulation & Transitive Dependency Analysis**.

In microservice architectures, enterprise cloud networks consist of hundreds of interconnected microservices, relational databases, Redis caches, Kafka message queues, shared secret vaults, IAM access roles, and external vendor APIs. 

When a database or core service suffers an outage, SREs need to answer critical questions instantly:
1. **What is the Blast Radius?** Which downstream microservices and customer-facing products across 5+ variable dependency tiers will fail?
2. **Are there Boot Deadlocks?** Are there circular dependency loops (`Service A -> Service B -> Service C -> Service A`) that prevent system rebooting?
3. **What is the Transitive Security Risk?** Can an untrusted external API transitively access production Vault secrets or admin IAM roles?

InfraPulse models these complex relationships in **CognoDB** and provides an interactive web UI with real-time outage simulation, Cytoscape.js topology visualization, and deadlock detection.

---

## ❓ 2. Why a Graph Database? (Graph vs. Relational Schema)

### The Relational (SQL) Bottleneck
In a traditional Relational Database (PostgreSQL/MySQL), dependencies are stored in relational join tables:
```sql
CREATE TABLE service_dependencies (
  parent_service_id VARCHAR(50),
  dependent_service_id VARCHAR(50),
  protocol VARCHAR(20)
);
```

#### Why SQL struggles:
- **Variable-Depth Traversals ($O(V^N)$):** Finding all downstream components affected by a failed database requires traversing dependencies of unknown depth ($1..N$ hops). In SQL, this requires **Recursive Common Table Expressions (`WITH RECURSIVE`)**. As dependency depth grows, SQL joins result in massive intermediate table scans and exponential memory consumption.
- **Boot Loop / Cycle Detection:** Detecting circular dependency paths in SQL requires custom array tracking inside recursive CTEs to prevent infinite loops.
- **Rigid Schema Evolution:** Adding a new entity type (e.g. Secret Vault or IAM Role) requires creating new relational tables, foreign key constraints, and rewriting multi-table `JOIN` queries.

### The Graph Database (openCypher in CognoDB) Advantage
In CognoDB, infrastructure components are **Labeled Nodes** and relationships are **First-Class Typed Edges** stored with direct pointer references (index-free adjacency).

| Query Operation | Relational SQL Approach | CognoDB openCypher Approach |
| :--- | :--- | :--- |
| **Multi-Hop Traversal (1..6 hops)** | Complex 30-line `WITH RECURSIVE` CTE | `MATCH (failed {id: $id})<-[:DEPENDS_ON|READS_FROM|WRITES_TO*1..6]-(dependent) RETURN dependent` |
| **Cycle / Deadlock Detection** | Custom loop arrays & recursive CTEs | `MATCH path = (s:Microservice)-[:DEPENDS_ON*2..6]->(s) RETURN path` |
| **Transitive Secret Reachability** | 5-way SQL `INNER JOIN` across 5 tables | `MATCH path = (ext:ExternalAPI)-[*1..5]->(v:SecretVault) RETURN path` |
| **Performance** | $O(N^d)$ exponential join cost | $O(d)$ pointer-hopping traversal speed |

---

## 📐 3. Graph Data Model & Schema

```mermaid
graph TD
    classDef microservice fill:#06b6d4,stroke:#0891b2,color:#fff;
    classDef database fill:#10b981,stroke:#059669,color:#fff;
    classDef queue fill:#8b5cf6,stroke:#7c3aed,color:#fff;
    classDef vault fill:#f59e0b,stroke:#d97706,color:#fff;
    classDef iam fill:#ec4899,stroke:#db2777,color:#fff;
    classDef api fill:#64748b,stroke:#475569,color:#fff;

    OrderService[":Microservice (Order Service)"]:::microservice
    AuthService[":Microservice (Auth Service)"]:::microservice
    InventoryAPI[":Microservice (Inventory API)"]:::microservice

    UsersDB[":Database (PostgreSQL Users)"]:::database
    SessionRedis[":Database (Redis Cluster)"]:::database

    KafkaQueue[":Queue (Kafka Order Events)"]:::queue
    ProdVault[":SecretVault (HashiCorp Vault)"]:::vault
    AdminRole[":IAMRole (Cluster Admin)"]:::iam
    TwilioAPI[":ExternalAPI (Twilio SMS)"]:::api

    OrderService -->|":DEPENDS_ON"| AuthService
    OrderService -->|":DEPENDS_ON"| InventoryAPI
    AuthService -->|":READS_FROM"| UsersDB
    AuthService -->|":READS_FROM"| SessionRedis
    AuthService -->|":USES_SECRET"| ProdVault
    AuthService -->|":ASSUMES_ROLE"| AdminRole
    InventoryAPI -->|":DEPENDS_ON"| OrderService
```

### Labeled Nodes
- `(:Microservice {id, name, team, status, environment, latencyMs})`
- `(:Database {id, name, engine, isCluster, region})`
- `(:Queue {id, name, technology, throughputRps})`
- `(:SecretVault {id, name, provider, rotationDays})`
- `(:IAMRole {id, name, privileges, isAdmin})`
- `(:ExternalAPI {id, name, vendor, slaPercentage})`

### Typed Relationships
- `[:DEPENDS_ON {protocol, timeoutMs}]` (Microservice -> Microservice / API)
- `[:READS_FROM]` / `[:WRITES_TO]` (Microservice -> Database / Queue)
- `[:USES_SECRET {accessLevel}]` (Microservice -> SecretVault)
- `[:ASSUMES_ROLE]` (Microservice -> IAMRole)

---

## 🔑 4. Core openCypher Queries Explained

All database queries in InfraPulse are **100% parameterised via the official Neo4j JavaScript driver** (no string concatenation).

### 1. Parameterised Multi-Hop Blast Radius Traversal
```cypher
MATCH (failed {id: $nodeId})
MATCH path = (failed)<-[:DEPENDS_ON|READS_FROM|WRITES_TO|USES_SECRET*1..6]-(dependent)
RETURN dependent, length(path) AS depth, nodes(path) AS impactPath
ORDER BY depth ASC
```
* **Explanation:** Traverses upstream from a root failure node through variable dependency lengths ($1..6$ hops), finding all services that indirectly depend on the failed component.

### 2. Boot Loop & Cycle Deadlock Detection
```cypher
MATCH path = (s:Microservice)-[:DEPENDS_ON*2..6]->(s)
RETURN nodes(path) AS cycleNodes, length(path) AS cycleLength
LIMIT 10
```
* **Explanation:** Identifies circular dependency paths where microservices depend on each other in a loop, alerting SREs to boot deadlocks.

### 3. Transitive Security & Secret Vault Access Chain
```cypher
MATCH path = (ext:ExternalAPI)-[*1..5]->(target)
WHERE target:SecretVault OR target.isAdmin = true
RETURN path, length(path) AS len
LIMIT 10
```
* **Explanation:** Discovers security paths connecting public external APIs to sensitive Vault secrets.

---

## 🚀 5. Setup & Running Instructions

### Prerequisites
- Node.js (v18+)
- Free CognoDB Cloud Account ([console.cognodb.com](https://console.cognodb.com))

### Step 1: Provision CognoDB Instance
1. Go to [https://console.cognodb.com/signup](https://console.cognodb.com/signup) and create a free `c0` instance.
2. Copy your connection details:
   - **URI:** `bolt+s://<instance-id>.databases.cognodb.cloud`
   - **User:** `cognodb`
   - **Password:** `<your-saved-password>`

### Step 2: Configure Environment Variables
Create or edit `.env` in the root directory:
```env
COGNO_URI=bolt+s://your-instance-id.databases.cognodb.cloud
COGNO_USER=cognodb
COGNO_PASSWORD=your-saved-password
PORT=5000
```

### Step 3: Install Dependencies & Seed Database
```bash
# 1. Install root, server, and client dependencies
npm run install:all

# 2. Run the seed script to load realistic cloud infrastructure graph into CognoDB
npm run seed
```

### Step 4: Start Development Application
```bash
# Launches Express API backend (:5000) and Vite React Frontend (:3000) concurrently
npm run dev
```

Open your browser at **`http://localhost:3000`** to explore the application!

---

## 🛠️ 6. Engineering & Project Structure

```
wexa/
├── package.json               # Master orchestration & dev scripts
├── .env.example               # Template for CognoDB credentials
├── README.md                  # Comprehensive documentation
├── scripts/
│   └── seed.js                # Parameterised openCypher database seeder
├── server/
│   ├── index.js               # Express server entry point
│   ├── db.js                  # CognoDB / Neo4j driver connection module & health checks
│   ├── routes/
│   │   └── graphRoutes.js     # REST API endpoint definitions
│   └── controllers/
│       └── graphController.js # Parameterised Cypher query handlers & fallback engine
└── client/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx            # Tab routing & global dashboard state
        ├── api.js             # Axios API client
        └── components/
            ├── Header.jsx              # Navbar & database connection status badge
            ├── MetricsCards.jsx        # Summary counters (Nodes, Edges, Deadlocks)
            ├── GraphCanvas.jsx         # Cytoscape.js interactive graph renderer
            ├── BlastRadiusPanel.jsx    # Live Outage Simulator
            ├── CycleDetectorPanel.jsx  # Boot-deadlock loop detector
            ├── SecurityPathPanel.jsx   # Secret reachability audit
             font-mono NodeDetailsModal.jsx    # Property inspector slide-over
```

---

## 🔒 7. Security & Environment Protection
- Database credentials (`COGNO_URI`, `COGNO_PASSWORD`) are loaded strictly via `process.env` and `dotenv`.
- `.env` is listed in `.gitignore` to prevent sensitive credentials from ever being committed.
- Parameterised Cypher queries prevent Cypher injection vulnerabilities.

---

## 📄 License
MIT License. Built for the Wexa AI Candidate Take-Home Assignment.
