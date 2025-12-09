# Product Vision

## Why Peerion?

Modern chat platforms like Discord, Slack, and Teams have become essential communication tools. However, they all share critical limitations:

- **Centralized control**: A single company controls your data, your account, and can ban or delete you at will
- **Privacy concerns**: Messages are stored on corporate servers and can be accessed by employees or government requests
- **Platform lock-in**: You can't move your community to different infrastructure
- **Trust requirements**: You must trust the platform operator to act in your best interest

Peerion addresses these limitations by building a chat platform where:

1. **No one can take away your account** - You control your identity through cryptographic keys
2. **No central authority** - Data is distributed across a peer-to-peer network
3. **Cryptographic trust** - Permissions and roles are enforced by math, not policy
4. **Self-hostable** - Anyone can run relay nodes and participate in the network
5. **True privacy** - End-to-end encryption means only you and your recipients can read messages

## Core Philosophy

### Freedom Through Cryptography

Rather than trusting platform operators to enforce rules, Peerion uses cryptographic signatures to make certain actions mathematically impossible without the right keys. A malicious client can't promote itself to server admin without the owner's signature. A compromised relay node can't read your encrypted messages.

### User Sovereignty

Your account is yours. You can lose your devices, forget your password, or have your computer stolen, but as long as you have your recovery seed, you can always reconstruct your identity and regain full control. No customer support, no verification process, no waiting.

### Decentralization as Resilience

With no central servers, there's no single point of failure. Communities can survive even if some relay nodes go offline. Users can self-host their own infrastructure or use community-provided peers.

## User Stories

### Account Management

- **As a new user**, I can create an account that generates a recovery seed (12-24 words), which I safely store offline. This seed is my ultimate backup and gives me full account control.

- **As a user logging in on a new device**, I enter my username and password. This decrypts my identity key stored in GUN, and I can immediately start chatting. The new device gets its own device key for signing device-local actions.

- **As a user who forgot their password**, I can use my recovery seed to reconstruct my offline root key `K_root`, then set a new password. No central authority is involved.

- **As a security-conscious user**, I can view all devices currently authorized on my account. To revoke a lost or stolen device, I use my recovery seed to perform a root operation.

- **As a user migrating to a new device**, I can export my recovery seed (or backup file) to set up my account on the new device without compromising security.

### Servers and Communities

- **As a community leader**, I can create a public server where anyone can join and participate in discussions, similar to public Discord servers.

- **As a server owner**, I can create a private server that requires invites. I can allow any member to generate invite links (if I enable that setting), or restrict invitations to maintainers only.

- **As a server owner**, I can promote trusted members to "maintainer" role, giving them permission to modify server settings, manage channels, and moderate content - but I remain the only one who can add/remove maintainers.

- **As a server maintainer**, I can create new channels, modify server settings (name, description, rules), and help manage the community.

- **As a server member**, I can see all server settings (they're publicly readable to all members), join channels, and participate in discussions. I can also invite new members if the server settings allow it.

- **As a privacy-focused server owner**, I can enable end-to-end encryption for some or all channels, ensuring that relay nodes and unauthorized users cannot read messages.

### Direct Messaging

- **As a user**, I can send direct messages to any other user I know the ID of. These DMs are always end-to-end encrypted.

- **As a user**, I can have group DMs with multiple participants, all E2EE.

- **As a paranoid user**, I can verify the fingerprint of my conversation partner's identity key to ensure I'm talking to the right person (no man-in-the-middle).

### Self-Hosting and Decentralization

- **As a technically skilled user**, I can run my own GUN relay node on a VPS or home server, contributing to the network's resilience.

- **As a community with specific requirements**, we can run our own fleet of relay nodes and configure our clients to prioritize or exclusively use our infrastructure.

- **As a developer**, I can inspect the GUN graph, understand the protocol, and build alternative clients or tools that interoperate with Peerion.

## Out of Scope for MVP

The following features are explicitly NOT planned for the initial MVP, though they may be considered for later phases:

### Not in MVP

- **Voice/video calling** - Text-only for MVP
- **Advanced moderation tools** - Basic kick/ban only
- **Mobile apps** - Desktop-first approach
- **Rich media embeds** - Basic image/file support only
- **Bots and integrations** - No bot API initially
- **Search and archiving** - Local device search only
- **Threads and reactions** - Basic linear chat only
- **Screen sharing** - Not in scope
- **Status and presence** - Simplified presence only

### Maybe Later

- **Federation with other protocols** - Possible but not a priority
- **Monetization features** - Not planned (this is FOSS)
- **AI features** - Users can run local AI; platform stays simple
- **Cryptocurrency integration** - Not core to the vision

## Open Source Goals

### Self-Hostability

Anyone should be able to:

1. Clone this repo
2. Run `pnpm install && pnpm build`
3. Deploy a relay node on any Node.js-compatible host
4. Build and distribute the desktop client

No API keys, no registration, no dependencies on Peerion-operated infrastructure.

### Protocol Documentation

The protocol should be so well-documented that:

- Alternative clients can be built in any language
- Security researchers can audit the cryptographic design
- Future maintainers can understand design decisions

### Community-Driven Development

- Open issues and discussions for major decisions
- Clear contribution guidelines
- Respect for backwards compatibility
- Transparent security advisories if vulnerabilities are found

## Success Metrics

We'll know Peerion is successful when:

1. **Users can self-host**: At least 10% of active relay nodes are community-run (not official)
2. **Protocol is understood**: At least one alternative client implementation exists
3. **Communities migrate**: Real communities switch from centralized platforms to Peerion
4. **Security holds**: No critical cryptographic vulnerabilities in 1 year of operation
5. **Network resilience**: Network continues operating even if official nodes go offline

## Non-Goals

### Not Trying to Be

- **A blockchain** - We use GUN for practical P2P sync, not for consensus or cryptocurrency
- **Anonymity network** - Not Tor or I2P; identity is pseudonymous, not anonymous
- **Enterprise SaaS** - Not building a hosted service or business model
- **Social network** - Not trying to replace Twitter/Facebook; just chat

### Deliberate Trade-offs

- **Convenience vs. Security**: We choose security. No password reset via email.
- **Simplicity vs. Features**: We choose simplicity. No kitchen-sink feature set.
- **Decentralization vs. Performance**: We accept some performance cost for true P2P architecture.

---

**The vision**: A chat platform where users, not platform operators, have control. Where cryptography, not terms of service, defines what's possible. Where communities can truly own their digital spaces.
