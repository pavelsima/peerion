# Peerion

> Decentralized, end-to-end encrypted, Discord-style chat using GUN.js and Tauri

## Overview

Peerion is a decentralized chat application that brings Discord-like user experience to a peer-to-peer architecture. Built with Tauri for the desktop client and GUN.js for decentralized data storage and synchronization, Peerion ensures that no central authority controls your conversations or account data.

**Key Technologies:**

- **Frontend**: Tauri + Vue 3 + TypeScript for a native, performant desktop experience
- **Backend**: GUN.js relay nodes (peer-to-peer graph database)
- **Crypto**: Client-side encryption with keypairs and an offline root key for account control

## Key Features

### 🔒 True Decentralization

- No central database of users or messages
- GUN relay nodes can be self-hosted by anyone
- Data is distributed across peer network
- Clients can connect to any set of relay peers

### 🔐 End-to-End Encryption

- All DMs and (optionally) server channels are E2EE
- Messages encrypted client-side with conversation/channel keys
- Relay nodes only see ciphertext, never plaintext

### 🏛️ Public & Private Servers

- **Public servers**: Anyone can join (with optional approval)
- **Private servers**: Invite-only, with member-controlled invites
- Roles: owner, maintainer, member
- Cryptographically enforced permissions

### 🔑 Offline Root Key Architecture

- Account identified by identity keypair `K_id`
- Per-device keys `K_dev` for daily operations
- **Offline root key `K_root`** for critical account operations
- No device has permanent full control without root key
- Root key only reconstructed from recovery seed when needed

**What devices can do without root:**

- Login and chat normally
- Join/create servers
- Manage server roles (if authorized)
- View device list and self-logout

**What requires offline root key:**

- Change account password
- Add or revoke devices
- Change recovery seed/backup
- Any irreversible account-level changes

## Architecture at a Glance

```
┌─────────────────┐         ┌──────────────┐         ┌─────────────────┐
│  Desktop Client │◄───────►│  GUN Relay   │◄───────►│  Desktop Client │
│  (Tauri + Vue)  │         │     Node     │         │  (Tauri + Vue)  │
└─────────────────┘         └──────────────┘         └─────────────────┘
        │                           │                          │
        │                           │                          │
        └───────────────────────────┴──────────────────────────┘
                                    │
                          Decentralized GUN Graph
                        (replicated across peers)
                                    │
                          ┌─────────┴─────────┐
                          │                   │
                   ┌──────▼──────┐    ┌──────▼──────┐
                   │  More Relay │    │  Self-Hosted│
                   │    Nodes    │    │    Peers    │
                   └─────────────┘    └─────────────┘
```

**Flow:**

1. Client encrypts messages locally
2. Encrypted data pushed to connected GUN peers
3. Peers replicate and sync data across network
4. Other clients pull encrypted data and decrypt locally
5. No peer or relay ever sees plaintext

## Repo Structure

```
peerion/
├── apps/
│   ├── desktop-client/     # Tauri + Vue 3 + TypeScript desktop app
│   └── peer-node/          # Node.js + TypeScript GUN relay server
├── packages/
│   ├── protocol/           # Shared TypeScript types for IDs, schema, events
│   └── crypto/             # Shared crypto library for keys, identity, accounts
├── docs/
│   ├── product-vision.md   # Product vision and user stories
│   ├── architecture.md     # Technical architecture details
│   ├── security-model.md   # Security philosophy and threat model
│   └── protocol.md         # Protocol specification
├── package.json            # Root workspace configuration
├── pnpm-workspace.yaml     # pnpm workspace definition
└── LICENSE                 # MIT License
```

## Status

## Status

✅ **Initial Setup Complete**

The monorepo structure, core packages, and application skeletons are in place. The project is ready for active development.

## Getting Started (Future)

```bash
# Install dependencies
pnpm install

# Run desktop client in dev mode
pnpm dev:desktop

# Run a local GUN relay peer
pnpm dev:peer

# Build all packages
pnpm build
```

## Roadmap

### Phase 1: MVP (Foundation)

- [ ] Account creation with recovery seed
- [ ] Basic login/logout with password
- [ ] Simple DM functionality with E2EE
- [ ] One public server implementation
- [ ] Connect to community-run GUN peers

### Phase 2: Multi-Device & Permissions

- [ ] Device management (add/revoke)
- [ ] Offline root key operations
- [ ] Private servers with invites
- [ ] Full permission enforcement (owner/maintainer/member)
- [ ] Server settings management

### Phase 3: Polish & Expansion

- [ ] Rich media support (images, files)
- [ ] Improved UI/UX
- [ ] Self-hosted peer documentation
- [ ] Mobile apps (React Native or similar)
- [ ] Voice/video (stretch goal)

## Contributing

This is an open-source project. Contributions are welcome! Please read the documentation in `docs/` to understand the architecture and security model before contributing.

## License

MIT - see [LICENSE](LICENSE) for details.

## Learn More

- [Product Vision](docs/product-vision.md) - Why this project exists and user stories
- [Architecture](docs/architecture.md) - Technical deep-dive
- [Security Model](docs/security-model.md) - Threat model and key hierarchy
- [Protocol](docs/protocol.md) - Protocol specification

---

**Note:** This project prioritizes cryptographic security and user sovereignty over convenience. The offline root key model means there's no "reset password" feature - users must safely store their recovery seed.
