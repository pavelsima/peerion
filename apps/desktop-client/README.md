# Peerion Desktop Client

## GUN Integration

This client now includes a lightweight GUN integration layer (`src/gun/gunClient.ts`).
It connects to a relay node (default: `http://localhost:8765/gun`).

### Configuration

You can override the peer list using `VITE_PEERION_PEERS`:

```bash
VITE_PEERION_PEERS="http://localhost:8765/gun,https://remote-peer/gun" pnpm dev:desktop
```

### Development

To run the full stack locally:

1. Start the peer node: `pnpm dev:peer` (in root)
2. Start the desktop client: `pnpm dev:desktop` (in root)

---

Peerion desktop client: Tauri + Vue 3 app providing a Discord-like UI that connects to Peerion GUN peers.

## Authentication Flow (Current State)

The authentication UI is implemented with Login and Signup forms.

- **Login**: Accepts any username and password (currently simulated).
- **Signup**: Accepts username, password, and confirmation (currently simulated).

It uses the Pinia `session` store and `accountService` domain layer.

### Auth Flow

- Sign up (creates GUN user + session).
- Login (restores session using mock creds/private key).
- Logout (clears session).

### Servers UI (Current State)

- **Sidebar**: Lists available servers (currently mocked/local).
- **Create Server**: "Plus" button opens a modal to create a new server (Public/Private).
- **Selection**: Unlocks the main chat view with the selected server's context.
- _Note_: Data is currently mocked or minimally persisted in memory. Roles are displayed but not yet cryptographically enforced.

### Device Management (Current State)

- **Settings -> Devices**: Displays a list of devices (Current, Active, Revoked).
- **Revoke Action**: Allows revoking non-current devices (stubbed).
- **Stubbed Logic**: Implementation uses stubbed data and simulated delays. Real revocation will require root key authorization and GUN records.

## Tech Stack

- **Tauri 2**: Desktop shell
- **Vue 3**: Frontend framework
- **Vite**: Build tool
- **Pinia**: State management
- **Vue Router**: Navigation
- **TypeScript**: Language

## Development

Run the development server (web only):

```bash
pnpm dev
# OR from root
pnpm dev:desktop
```

Run the desktop app (Tauri):

```bash
pnpm tauri:dev
```

## Architecture

This client is designed to be a "thick" client that talks to:

1.  `@peerion/protocol`: For shared types and protocol definitions.
2.  `@peerion/crypto`: For E2EE (TODO).
3.  GUN Relay: Connects to peer nodes.

The **Domain Layer** (`src/domain/`) wraps these libraries to provide clean, framework-agnostic services:

- `accountService`: User identity, login/signup.
- `deviceService`: Device management.
- `serverService`: Server (community) management operations.

## Current Status (Scaffold)

- layout: Discord-like sidebar and main content area.
- auth: Placeholder login/register screens.
- chat: Placeholder chat interface.
- state: Stubbed Pinia stores for session and UI.

### Invites & Membership (Current State)

- **Invites**:
  - Private servers can generate invites (UI in server panel).
  - Users can join servers via an invite code using the "Join Server" button in the sidebar.
  - Invites have configurable max uses and expiration.
- **Membership**:
  - Members list shows online/offline members (mocked).
  - Roles (Owner, Maintainer, Member) are displayed.
- **Note**: Implementation is still mocked/local. Later tasks will enforce this via GUN storage and cryptographic signatures.
