import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import graphRoutes from './routes/graphRoutes.js';
import { checkConnection } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/graph', graphRoutes);

// Serve static React production build files
const clientDistPath = path.resolve(__dirname, '../client/dist');
app.use(express.static(clientDistPath));

// Catch-all route to serve React app for frontend routes
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  }
});

app.listen(PORT, async () => {
  console.log(`🚀 InfraPulse Graph Server running on http://localhost:${PORT}`);
  const status = await checkConnection();
  if (status.isConnected) {
    console.log(`✅ Connected to CognoDB instance: ${status.uri}`);
  } else {
    console.log(`⚠️  CognoDB instance not connected: ${status.error || 'Check .env'}`);
    console.log(`ℹ️  Running in seamless Mock Fallback Mode so UI functions seamlessly.`);
  }
});
