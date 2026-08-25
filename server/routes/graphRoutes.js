import express from 'express';
import {
  getHealthStatus,
  getTopology,
  getBlastRadius,
  getCycles,
  getSecurityPaths,
  getMetrics
} from '../controllers/graphController.js';

const router = express.Router();

router.get('/health', getHealthStatus);
router.get('/topology', getTopology);
router.get('/blast-radius/:id', getBlastRadius);
router.get('/cycles', getCycles);
router.get('/security-paths', getSecurityPaths);
router.get('/metrics', getMetrics);

export default router;
