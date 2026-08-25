import neo4j from 'neo4j-driver';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from root or server dir
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const uri = process.env.COGNO_URI || 'bolt+s://demo.databases.cognodb.cloud';
const user = process.env.COGNO_USER || 'cognodb';
const password = process.env.COGNO_PASSWORD || '';

let driver = null;
let isConnected = false;
let lastError = null;

export const getDriver = () => {
  if (!driver) {
    try {
      // CognoDB uses standard Neo4j Bolt protocol driver
      driver = neo4j.driver(uri, neo4j.auth.basic(user, password), {
        maxConnectionLifetime: 3 * 60 * 1000,
        maxConnectionPoolSize: 50,
        connectionAcquisitionTimeout: 5000,
        logging: neo4j.logging.console('info')
      });
    } catch (err) {
      console.error('Failed to instantiate Neo4j driver:', err.message);
      lastError = err.message;
    }
  }
  return driver;
};

export const checkConnection = async () => {
  const drv = getDriver();
  if (!drv) return { success: false, error: 'Driver initialization failed' };
  
  const session = drv.session();
  try {
    const result = await session.run('RETURN 1 AS status');
    const val = result.records[0].get('status').toNumber();
    isConnected = (val === 1);
    lastError = null;
    return { success: true, isConnected: true, uri };
  } catch (err) {
    isConnected = false;
    lastError = err.message;
    console.warn(`[CognoDB Warning] Connection check failed for ${uri}: ${err.message}`);
    return { 
      success: false, 
      isConnected: false, 
      error: err.message,
      hint: 'Please ensure your COGNO_URI and COGNO_PASSWORD in .env match your CognoDB console instance.'
    };
  } finally {
    await session.close();
  }
};

export const getSession = () => {
  const drv = getDriver();
  return drv ? drv.session() : null;
};

export const getConnectionState = () => ({
  isConnected,
  uri,
  user,
  lastError
});

export const closeDriver = async () => {
  if (driver) {
    await driver.close();
    driver = null;
    isConnected = false;
  }
};
