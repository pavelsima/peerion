/**
 * Peerion Peer Node
 * 
 * This service acts as a GUN relay and storage node for the Peerion decentralized chat.
 * 
 * CORE RESPONSIBILITIES:
 * - Relay messages between connected peers (desktop clients, other nodes).
 * - Persist graph data to disk (using GUN's default RAD/radisk storage).
 * - Provide a stable public endpoint for clients to connect to.
 * 
 * SECURITY MODEL:
 * - This node is "dumb". It does NOT decrypt messages or manage permissions.
 * - All data is end-to-end encrypted; this node only sees ciphertext.
 * - Authenticated permissions (who can write what) are enforced by cryptographic signatures
 *   and protocol rules checked by clients (and potentially validated here via SEA, but
 *   relay-only logic is preferred for scalability).
 */

import express from 'express';
import Gun from 'gun';
import cors from 'cors';
import { type Server } from 'http';
import fs from 'fs';
import path from 'path';

// Configuration
const PORT = Number(process.env.PEERION_PORT || process.env.PORT || 8765);
const PEERS = (process.env.PEERION_PEERS || '')
  .split(',')
  .map((p) => p.trim())
  .filter(Boolean);

// Ensure data directory exists (GUN defaults to 'radata' in CWD)
const DATA_DIR = process.env.PEERION_DATA_DIR || path.join(process.cwd(), 'radata');
if (!fs.existsSync(DATA_DIR)) {
  console.log(`[Peerion] Creating data directory: ${DATA_DIR}`);
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Setup Express
const app = express();

// Middleware
app.use(cors({ origin: true })); // Allow all origins for now (typical for public relays)
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: Date.now(),
    uptime: process.uptime(),
    peers_configured: PEERS.length,
  });
});

// GUN Endpoint (Warning/Info)
app.get('/gun', (req, res) => {
  res.status(200).send('Peerion GUN Relay Endpoint. Connect via WebSocket.');
});

// Start Server
const server = app.listen(PORT, () => {
  console.log('--------------------------------------------------');
  console.log(`🚀 Peerion Peer Node running on port ${PORT}`);
  console.log(`📡 GUN Endpoint: http://localhost:${PORT}/gun`);
  if (PEERS.length > 0) {
    console.log(`🔗 Peering with: ${PEERS.join(', ')}`);
  }
  console.log(`💾 Data storage: ${DATA_DIR}`);
  console.log('--------------------------------------------------');
});

// Initialize GUN
// @ts-expect-error Types for GUN are often imperfect regarding server integrations
const gun = Gun({
  web: server,
  peers: PEERS,
  file: DATA_DIR, // Explicitly set data dir
  radisk: true,   // Ensure storage is enabled
  verify: {
    check: () => true // Allow all graph operations (relay mode) - stricter checks happen at protocol layer if needed
  }
});

// Log simplistic events
// Note: GUN's internal logging can be verbose; we just mark startup here.
console.log('[Peerion] GUN instance initialized.');
