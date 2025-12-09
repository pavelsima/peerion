# Peerion Peer Node

This service acts as a **GUN relay and storage node** for the Peerion decentralized chat application. It provides a stable endpoint for desktop clients to connect to, ensuring message delivery and data persistence even when clients are offline.

## Architecture

- **Role**: "Dumb" Relay & Storage.
- **Protocol**: GUN (WebSocket/HTTP).
- **Security**: Does NOT handle encryption keys or application permissions. All data is end-to-end encrypted by clients.

## Getting Started

### Prerequisites

- Node.js (v18+)
- pnpm

### Running Locally

To start the peer node in development mode:

```bash
pnpm dev:peer
```

The node will start on port `8765` by default.

### Configuration

You can configure the node using environment variables:

| Variable           | Description                                           | Default    |
| ------------------ | ----------------------------------------------------- | ---------- |
| `PEERION_PORT`     | HTTP port to listen on.                               | `8765`     |
| `PEERION_PEERS`    | Comma-separated list of other peer URLs to sync with. | `""`       |
| `PEERION_DATA_DIR` | Directory to store graph data.                        | `./radata` |

**Example:**

```bash
PEERION_PORT=9000 PEERION_PEERS="https://peer1.example.com/gun" pnpm dev:peer
```

### Health Check

You can verify the node is running by hitting the health endpoint:

```bash
curl http://localhost:8765/health
# {"status":"ok", ...}
```
