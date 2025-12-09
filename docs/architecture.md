# Architecture

## Overview

Peerion is built as a decentralized chat application with three main components:

1. **Desktop Client** - Tauri + Vue 3 + TypeScript application
2. **GUN Relay Nodes** - Lightweight Node.js servers for data sync
3. **Shared Libraries** - Protocol definitions and crypto utilities

The architecture prioritizes **client-side computation** and **end-to-end encryption**, with relay nodes acting as "dumb" storage and synchronization infrastructure.

## High-Level Components

### Desktop Client (`apps/desktop-client`)

**Technology Stack:**

- **Tauri** - Rust-based desktop framework (smaller binaries than Electron)
- **Vue 3** - Reactive UI framework with Composition API
- **TypeScript** - Type-safe application code
- **GUN.js** (client-side) - Decentralized database client
- **libsodium-wrappers** or **TweetNaCl** - Cryptographic operations

**Responsibilities:**

- User interface (servers, channels, DMs, settings)
- Local key management and storage
- Message encryption/decryption
- Connecting to and syncing with GUN relay peers
- Signature verification for permissions
- Local message caching and indexing

**NOT Responsible For:**

- Running a relay node (unless user explicitly opts-in)
- Storing other users' messages (beyond temporary cache)
- Enforcing permissions on behalf of others

### GUN Relay Node (`apps/peer-node`)

**Technology Stack:**

- **Node.js** - Runtime environment
- **TypeScript** - Type-safe server code
- **GUN.js** (server-side) - Peer-to-peer graph database
- **Express** or **Fastify** - HTTP/WebSocket server

**Responsibilities:**

- Accept WebSocket connections from clients
- Store encrypted graph data
- Replicate data with other relay peers
- Serve data to requesting clients
- Basic rate limiting and spam protection

**NOT Responsible For:**

- Decrypting messages
- Enforcing user permissions (clients validate signatures)
- User authentication (identity is cryptographic)
- Moderation or content filtering

**Deployment:**

- Can run on any VPS, cloud instance, or home server
- Requires Node.js 18+
- Minimal configuration (just ports and peer list)
- Can be behind reverse proxy (nginx, Caddy)

### Shared Packages

#### `packages/protocol`

TypeScript library defining:

- Data types (IDs, roles, message structures)
- Graph schema conventions
- Event record formats
- Validation utilities

Used by both client and server for consistent data handling.

#### `packages/crypto`

TypeScript library providing:

- Key generation (identity, device, root)
- Encryption/decryption wrappers
- Signature creation/verification
- Recovery seed handling
- Password-based key derivation

Used primarily by client; server never needs crypto operations.

## Monorepo Structure

```
peerion/
├── apps/
│   ├── desktop-client/        # Main user-facing application
│   │   ├── src/               # Vue 3 + TS source
│   │   ├── src-tauri/         # Rust backend for Tauri
│   │   └── package.json
│   └── peer-node/             # GUN relay server
│       ├── src/
│       │   ├── index.ts       # Server entry point
│       │   └── config.ts      # Configuration handling
│       └── package.json
├── packages/
│   ├── protocol/              # Shared type definitions
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── ids.ts         # User, Server, Channel IDs
│   │   │   ├── types.ts       # Core data types
│   │   │   └── events.ts      # Event/record schemas
│   │   └── package.json
│   └── crypto/                # Cryptographic utilities
│       ├── src/
│       │   ├── index.ts
│       │   ├── keys.ts        # Key generation/management
│       │   ├── encryption.ts  # Encrypt/decrypt
│       │   └── signatures.ts  # Sign/verify
│       └── package.json
└── docs/                      # Documentation
```

## Data Flow

### Message Send Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. User types message in Desktop Client                        │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Client encrypts message with conversation/channel key       │
│    - Looks up shared key from local keystore                   │
│    - Encrypts plaintext → ciphertext                           │
│    - Adds metadata (timestamp, sender ID)                      │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. Client signs message with device key K_dev                  │
│    - Creates signature over (ciphertext + metadata)            │
│    - Proves this device sent the message                       │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Client writes to GUN graph                                   │
│    - PUT to channels[channelId].messages[messageId]            │
│    - GUN automatically syncs to connected peers                │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. GUN relay nodes receive and replicate                       │
│    - Store encrypted message (can't decrypt)                   │
│    - Forward to other connected relay peers                    │
│    - Serve to clients subscribed to this channel               │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. Recipient client receives encrypted message                 │
│    - GUN.on() listener fires with new data                     │
│    - Verifies signature (proves sender device)                 │
│    - Looks up shared key for conversation/channel              │
│    - Decrypts ciphertext → plaintext                           │
│    - Displays in UI                                            │
└─────────────────────────────────────────────────────────────────┘
```

**Key Point:** Relay nodes never see plaintext. They only store and forward ciphertext.

### Server Join Flow (Public Server)

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. User searches for server by ID or invite link               │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Client fetches server metadata from GUN                     │
│    - servers[serverId].settings                                │
│    - Reads: name, type (public/private), owner, roles          │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. Client checks if join is allowed                            │
│    - If public: proceed                                        │
│    - If private: requires valid invite code                    │
│    - If approval required: creates join request                │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Client creates JoinRecord                                    │
│    - Signs with user's identity key K_id                       │
│    - Includes: userId, serverId, timestamp                     │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. Client writes to GUN graph                                   │
│    - servers[serverId].members[userId] = JoinRecord            │
│    - users[userId].servers[serverId] = { joined: timestamp }   │
└──────────────────┬──────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. Other clients validate membership                            │
│    - When rendering member list, verify each JoinRecord        │
│    - Check signature matches userId                            │
│    - If server is private, verify invite was valid             │
│    - Malicious records are ignored (signature won't verify)    │
└─────────────────────────────────────────────────────────────────┘
```

## Account & Key Model

### Key Hierarchy

```
                    ┌──────────────────────┐
                    │   Recovery Seed      │
                    │   (12-24 words)      │
                    │   User stores safely │
                    └──────────┬───────────┘
                               │
                          derives│
                               │
                               ▼
                    ┌──────────────────────┐
                    │   K_root             │
                    │   (Offline Root Key) │
                    │   NEVER stored       │
                    └──────────┬───────────┘
                               │
                          signs│
                               │
                ┌──────────────┴──────────────┐
                │                             │
                ▼                             ▼
     ┌────────────────────┐        ┌────────────────────┐
     │   K_id             │        │   PasswordChange   │
     │   (Identity Key)   │        │   DeviceRevoke     │
     │   Stored encrypted │        │   Other root ops   │
     └──────────┬─────────┘        └────────────────────┘
                │
           signs│
                │
                ▼
     ┌────────────────────┐
     │   K_dev            │
     │   (Device Keys)    │
     │   One per device   │
     └────────────────────┘
```

### Key Purposes

#### Recovery Seed

- Human-readable 12-24 word mnemonic (BIP39-style)
- User writes down and stores safely (offline backup)
- Can derive `K_root` when needed
- NEVER transmitted or stored in GUN

#### K_root (Offline Root Key)

- Derived from recovery seed
- Has ultimate control over account
- Used to sign critical operations:
  - Password changes
  - Device additions/revocations
  - Recovery seed rotation
  - Account delegation
- NEVER stored on any device
- Only reconstructed temporarily when needed
- Immediately cleared from memory after use

#### K_id (Identity Key)

- Public key serves as user ID
- Used for identity verification
- Signs user actions (join servers, send messages)
- Stored encrypted with password in GUN
- Decrypted when user logs in

#### K_dev (Device Keys)

- One keypair per device
- Signs device-local actions
- Can be revoked by K_root
- Stored locally on device
- Used for routine signing (messages, etc.)

### Account Operations

#### Login (Existing Device)

1. User enters username + password
2. Client fetches `users[userId].encryptedIdentity` from GUN
3. Derives key from password (PBKDF2 or Argon2)
4. Decrypts to get `K_id` private key
5. User can now chat and perform normal actions

#### Login (New Device)

1. Same as above, but no local device key exists
2. After decrypting `K_id`, generate new `K_dev` for this device
3. Create `DeviceCertificate` signed by `K_id`
4. Store `DeviceCertificate` in GUN at `users[userId].devices[deviceId]`
5. Store `K_dev` locally

#### Password Change (Requires Root)

1. User provides recovery seed
2. Client derives `K_root` from seed
3. User provides new password
4. Re-encrypt `K_id` with new password-derived key
5. Create `PasswordChangeRecord` signed by `K_root`
6. Write both to GUN
7. Clear `K_root` from memory

#### Device Revocation (Requires Root)

1. User provides recovery seed
2. Client derives `K_root`
3. Create `DeviceRevokeRecord` signed by `K_root`
4. Write to `users[userId].devices[deviceId].revoked`
5. Other clients check revocation status before accepting device signatures
6. Clear `K_root` from memory

## Server Model

### Server Types

#### Public Server

- Anyone can join without invitation
- Join process:
  1. Find server ID or invite link
  2. Client creates `JoinRecord` signed by user's `K_id`
  3. User immediately appears in member list
- Optional: Server owner can enable approval mode
  - Join requests go to pending queue
  - Owner/maintainers approve/deny

#### Private Server

- Invitation-only
- Join process:
  1. Existing member creates `InviteCode` (signed by their `K_id`)
  2. New user receives invite code
  3. Client creates `JoinRecord` including invite code
  4. Other clients verify invite is valid and signed by a member
- Settings control who can create invites:
  - Owner/maintainers only
  - Any member (default for private servers)

### Roles

#### Owner

- Created server (or transferred ownership)
- Can do everything:
  - Add/remove maintainers
  - Modify all settings
  - Create/delete channels
  - Kick/ban members
- Cannot be removed (except by transferring ownership)
- Operations signed by owner's `K_id`

#### Maintainer

- Promoted by owner
- Can:
  - Modify server settings (name, description, rules, etc.)
  - Create/delete channels
  - Kick members (not ban)
  - Create invites (always)
- Cannot:
  - Add/remove other maintainers
  - Remove owner
  - Delete server
- Operations signed by maintainer's `K_id`

#### Member

- Default role for all joined users
- Can:
  - Read all server settings
  - Post in channels
  - Create invites (if settings allow)
  - Leave server
- Cannot:
  - Modify settings
  - Manage channels
  - Kick others

### Permission Enforcement

Permissions are enforced **cryptographically** on the client side:

```
┌─────────────────────────────────────────────────────────────────┐
│ When receiving a ServerSettingsUpdate record:                  │
│                                                                 │
│ 1. Extract signature and claimed author (userId)               │
│ 2. Look up user's role in server member list                  │
│ 3. Check if role allows this operation                         │
│ 4. Verify signature matches userId's K_id                      │
│ 5. If valid: apply update                                      │
│ 6. If invalid: ignore record                                   │
└─────────────────────────────────────────────────────────────────┘
```

**Why this works:**

- GUN is eventually consistent; anyone can write anything
- But clients only accept records with valid signatures
- A user can't forge another user's signature without their private key
- A member can't "promote themselves" because the signature won't match an owner's key
- Malicious clients can spam invalid records, but they'll be ignored

### Settings Visibility

All server settings are **readable by all members**:

- Name, description, rules
- Channel list
- Member list and roles
- Invite settings
- Encryption settings

This transparency ensures:

- Members know the rules
- No hidden permissions
- Easy auditing of changes
- Democratic communities can verify maintainer actions

Only **writing** settings requires owner/maintainer role.

## Encryption

### Direct Messages (DMs)

1. When two users first message:
   - Perform ECDH key exchange using their `K_id` public keys
   - Derive shared symmetric key
   - Store in local keystore
2. All subsequent messages encrypted with this shared key
3. Uses authenticated encryption (XSalsa20-Poly1305 or similar)

### Group DMs

1. Creator generates random symmetric key
2. Encrypts key separately for each participant's `K_id`
3. Distributes encrypted keys
4. All messages encrypted with group key

### Server Channels

**Public channels (default):**

- Not encrypted (plaintext in GUN)
- Faster, simpler
- Suitable for public communities

**Private channels (opt-in):**

- Server owner/maintainer can enable E2EE per channel
- Similar to group DMs:
  - Random symmetric key for channel
  - Encrypted separately for each member's `K_id`
  - When members join, key re-encrypted for them
  - When members leave, key rotated (forward secrecy)

## Technology Choices

### Why Tauri?

- **Smaller binaries** than Electron (~3MB vs ~100MB)
- **Better performance** (Rust backend)
- **Security** (restricted APIs by default)
- **Native look** (uses system WebView)

### Why GUN?

- **True P2P** (not just "distributed" with leader election)
- **Eventual consistency** (works offline, syncs later)
- **Simple API** (put, get, on)
- **Relay nodes are dumb** (no consensus, no validation logic)
- **Graph structure** (natural fit for relational data)

### Why Vue 3?

- **Lightweight** compared to alternatives
- **Composition API** (better TypeScript support)
- **Reactive** (natural fit for real-time chat)
- **Mature ecosystem**

### Why Not...?

**Why not blockchain?**

- Don't need consensus
- Don't need cryptocurrency
- GUN provides sufficient decentralization without the complexity

**Why not Matrix/XMPP?**

- Those are federated (server-to-server), not P2P
- We want true decentralization without home servers
- Simpler protocol

**Why not IPFS?**

- IPFS is content-addressed, not mutable data
- GUN handles mutable state better
- Can integrate IPFS later for file storage

## Future Considerations

### Scalability

- Large servers may need selective sync (don't download all history)
- Channels could be separate GUN sub-graphs
- Relay nodes could specialize (some channels, not all)

### Mobile

- React Native or Flutter
- Share `@peerion/protocol` and `@peerion/crypto` (TS works in RN)
- Background sync challenges

### Moderation

- Content hashing for CSAM detection (local, privacy-preserving)
- Relay nodes could filter known-bad hashes
- Communities can run their own filtered relays

---

This architecture prioritizes **user control**, **cryptographic security**, and **decentralization** while maintaining a **practical, buildable** design.
