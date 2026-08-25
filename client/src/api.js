import axios from 'axios';

const API_BASE = '/api/graph';

export const fetchHealth = async () => {
  const res = await axios.get(`${API_BASE}/health`);
  return res.data;
};

export const fetchTopology = async () => {
  const res = await axios.get(`${API_BASE}/topology`);
  return res.data;
};

export const fetchBlastRadius = async (nodeId) => {
  const res = await axios.get(`${API_BASE}/blast-radius/${nodeId}`);
  return res.data;
};

export const fetchCycles = async () => {
  const res = await axios.get(`${API_BASE}/cycles`);
  return res.data;
};

export const fetchSecurityPaths = async () => {
  const res = await axios.get(`${API_BASE}/security-paths`);
  return res.data;
};

export const fetchMetrics = async () => {
  const res = await axios.get(`${API_BASE}/metrics`);
  return res.data;
};
