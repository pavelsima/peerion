# Protocol Specification

## Overview

This document describes the Peerion protocol: how data is structured in the GUN graph, what identifiers are used, and what event records exist for various operations.

The protocol is designed to be:

- **Verifiable**: All operations are signed and can be validated
- **Eventual-consistent**: Works with GUN's CRDT model
- **Extensible**: New record types can be added without breaking existing clients
- **Client-agnostic**: Any client implementing this spec can interoperate

## Identifiers

### User ID

**Format:** `user:<key-type>:<public-key-base64>`

**Example:** `user:ed25519:AbCdEf123...`

**Properties:**

- Derived from user's identity public key `K_id`
- Globally unique
- Human-readable display name stored separately

**Note:** Users may also have optional usernames, but the public key is the canonical ID.

---

### Server ID

**Format:** `server:<uuid>`

**Example:** `server:550e8400-e29b-41d4-a716-446655440000`

**Properties:**

- Generated randomly when server is created
- Globally unique (UUID v4)
- Not derived from any key (allows ownership transfer)

---

### Channel ID

**Format:** `channel:<server-id>:<channel-slug>`

**Example:** `channel:server:550e8400:general`

**Properties:**

- Scoped to a server
- Slug is human-readable (sanitized channel name)
- Combination is unique within the network

---

### Device ID

**Format:** `device:<hash-of-device-public-key>`

**Example:** `device:sha256:9f86d081884c7d65...`

**Properties:**

- Derived from device public key `K_dev`
- Unique per device
- Can be revoked

---

### Conversation ID (DMs)

**Format:** `conversation:<sorted-user-ids>`

**Example:** `conversation:user:ed25519:Alice..._user:ed25519:Bob...`

**Properties:**

- Deterministic: both parties compute the same ID
- User IDs are sorted lexicographically for consistency
- For group DMs: `conversation:<creator-id>:<random-uuid>`

---

### Message ID

**Format:** `msg:<timestamp>:<sender-id>:<nonce>`

**Example:** `msg:1234567890:user:ed25519:Alice...:abc123`

**Properties:**

- Timestamp (milliseconds since epoch)
- Sender ID (for fast lookups)
- Random nonce (prevents collisions)

---

## Graph Schema

The GUN graph is structured as follows. All paths are relative to the root.

### User Nodes

```
users/
  <userId>/
    profile:
      displayName: string
      avatar: string (URL or data URI)
      bio: string
      createdAt: timestamp

    encryptedIdentity:
      version: number
      kdf: string ("argon2id" | "pbkdf2")
      kdfParams: object
      salt: base64
      ciphertext: base64
      nonce: base64
      authTag: base64
      rootSignature: base64 (signed by K_root)

    devices/
      <deviceId>:
        deviceId: string
        publicKey: base64
        deviceName: string
        addedAt: timestamp
        certificate:
          signature: base64 (signed by K_id)
          claims:
            canSign: boolean
            canEncrypt: boolean
            validUntil: timestamp | null
        revoked: null | { at: timestamp, by: "root", signature: base64 }

    servers/
      <serverId>:
        joined: timestamp
        role: "owner" | "maintainer" | "member"

    conversations/
      <conversationId>:
        lastMessage: timestamp
        unreadCount: number (local only, not synced)
```

### Server Nodes

```
servers/
  <serverId>/
    settings:
      name: string
      description: string
      type: "public" | "private"
      icon: string (URL or data URI)
      createdAt: timestamp
      createdBy: userId
      owner: userId
      inviteSettings:
        membersCanInvite: boolean (default: true for private, false for public)
        requireApproval: boolean (default: false)

    members/
      <userId>:
        joinedAt: timestamp
        role: "owner" | "maintainer" | "member"
        joinRecord:
          type: "ServerJoin"
          userId: userId
          serverId: serverId
          timestamp: timestamp
          signature: base64 (signed by K_id)
          inviteCode: null | { code, createdBy, createdAt, signature }

    maintainers/
      <userId>:
        promotedAt: timestamp
        promotedBy: userId
        roleChangeRecord:
          type: "RoleChange"
          serverId: serverId
          targetUserId: userId
          newRole: "maintainer"
          timestamp: timestamp
          signature: base64 (signed by owner's K_id)

    channels/
      <channelId>:
        name: string
        slug: string
        description: string
        encrypted: boolean
        createdAt: timestamp
        createdBy: userId

        encryptionKey: null | {
          version: number
          encryptedFor:
            <userId>: base64 (encrypted with user's K_id public key)
            ...
        }

    invites/
      <inviteCode>:
        code: string
        createdBy: userId
        createdAt: timestamp
        expiresAt: timestamp | null
        maxUses: number | null
        uses: number
        revoked: boolean
        signature: base64 (signed by creator's K_id)
```

### Channel Nodes

```
channels/
  <channelId>/
    messages/
      <messageId>:
        id: messageId
        type: "text" | "image" | "file" | "system"
        senderId: userId
        deviceId: deviceId
        timestamp: timestamp

        content: string | null (null if encrypted)
        ciphertext: base64 | null (encrypted content)
        nonce: base64 | null

        signature: base64 (signed by K_dev)

        replyTo: messageId | null
        edited: null | { at: timestamp, signature: base64 }
        deleted: null | { at: timestamp, signature: base64 }
```

### Conversation Nodes (DMs)

```
conversations/
  <conversationId>/
    metadata:
      participants: userId[]
      createdAt: timestamp
      type: "dm" | "group-dm"

    encryptionKey:
      version: number
      sharedSecret: null (computed via ECDH for DMs)
      groupKey: null | {
        encryptedFor:
          <userId>: base64
          ...
      }

    messages/
      <messageId>:
        (same structure as channel messages)
```

---

## Event Records

Event records are immutable, signed data structures that represent state changes. They are stored in the GUN graph and validated by clients.

### Common Fields

All event records share these fields:

```typescript
{
  type: string; // Record type
  timestamp: number; // Unix timestamp (ms)
  signature: string; // Base64-encoded signature
  version: number; // Protocol version (currently 1)
}
```

---

### Account Records

#### PasswordChange

Signed by `K_root` (offline root key).

```typescript
{
  type: "PasswordChange";
  version: 1;
  userId: string;
  timestamp: number;

  // New encrypted identity
  newEncryptedIdentity: {
    version: number;
    kdf: string;
    kdfParams: object;
    salt: string;
    ciphertext: string;
    nonce: string;
    authTag: string;
  }

  // Signature by K_root
  rootSignature: string;
}
```

**Validation:**

1. Verify `rootSignature` using known root public key (derived from recovery seed)
2. Check `timestamp` is reasonable (not too far in past/future)
3. Apply new encrypted identity

---

#### DeviceCertificate

Signed by `K_id` (identity key).

```typescript
{
  type: "DeviceCertificate";
  version: 1;
  userId: string;
  deviceId: string;
  devicePublicKey: string; // K_dev public key
  deviceName: string;
  timestamp: number;

  claims: {
    canSign: boolean;
    canEncrypt: boolean;
    validUntil: number | null;
  }

  // Signature by K_id
  signature: string;
}
```

**Validation:**

1. Verify `signature` using user's K_id public key
2. Verify `deviceId` matches hash of `devicePublicKey`
3. Add device to user's device list

---

#### DeviceRevoke

Signed by `K_root` (offline root key).

```typescript
{
  type: "DeviceRevoke";
  version: 1;
  userId: string;
  deviceId: string;
  timestamp: number;
  reason: string; // Optional human-readable reason

  // Signature by K_root
  rootSignature: string;
}
```

**Validation:**

1. Verify `rootSignature` using root public key
2. Mark device as revoked
3. Reject future signatures from this device

---

### Server Records

#### ServerCreate

Signed by `K_id` (identity key of creator).

```typescript
{
  type: "ServerCreate";
  version: 1;
  serverId: string; // UUID
  creatorId: string; // userId
  timestamp: number;

  settings: {
    name: string;
    description: string;
    type: "public" | "private";
    icon: string | null;
    inviteSettings: {
      membersCanInvite: boolean;
      requireApproval: boolean;
    }
  }

  // Signature by creator's K_id
  signature: string;
}
```

**Validation:**

1. Verify `signature` using creator's K_id public key
2. Verify `serverId` is unique (not already in use)
3. Create server in graph

---

#### ServerJoin

Signed by `K_id` (identity key of joining user).

```typescript
{
  type: "ServerJoin";
  version: 1;
  serverId: string;
  userId: string;
  timestamp: number;

  // Required for private servers
  inviteCode: null | {
    code: string;
    createdBy: string;
    createdAt: number;
    signature: string; // Signed by inviter's K_id
  };

  // Signature by joining user's K_id
  signature: string;
}
```

**Validation:**

1. Verify `signature` using user's K_id public key
2. If server is private:
   - Verify invite code signature
   - Check inviter was a member at invite creation time
   - Check invite hasn't expired or been revoked
3. Add user to server member list

---

#### RoleChange

Signed by `K_id` (identity key of owner).

```typescript
{
  type: "RoleChange";
  version: 1;
  serverId: string;
  targetUserId: string; // User being promoted/demoted
  oldRole: "owner" | "maintainer" | "member";
  newRole: "owner" | "maintainer" | "member";
  timestamp: number;

  // Signature by server owner's K_id
  signature: string;
}
```

**Validation:**

1. Verify `signature` using current server owner's K_id public key
2. Verify signer is actually the owner
3. Apply role change

**Note:** Only owner can change roles to/from maintainer.

---

#### ServerSettingsUpdate

Signed by `K_id` (identity key of owner or maintainer).

```typescript
{
  type: "ServerSettingsUpdate";
  version: 1;
  serverId: string;
  updatedBy: string; // userId
  timestamp: number;

  // Fields to update (only include changed fields)
  updates: {
    name?: string;
    description?: string;
    icon?: string;
    inviteSettings?: {
      membersCanInvite?: boolean;
      requireApproval?: boolean;
    };
  };

  // Signature by owner or maintainer's K_id
  signature: string;
}
```

**Validation:**

1. Verify `signature` using updater's K_id public key
2. Check updater is owner or maintainer
3. Apply settings updates

---

#### InviteCreate

Signed by `K_id` (identity key of creator).

```typescript
{
  type: "InviteCreate";
  version: 1;
  serverId: string;
  inviteCode: string; // Random code
  createdBy: string; // userId
  timestamp: number;
  expiresAt: number | null;
  maxUses: number | null;

  // Signature by creator's K_id
  signature: string;
}
```

**Validation:**

1. Verify `signature` using creator's K_id public key
2. Check creator is a member of the server
3. If server settings restrict invites, check creator is owner/maintainer
4. Add invite to server invite list

---

### Channel Records

#### ChannelCreate

Signed by `K_id` (identity key of creator - must be owner or maintainer).

```typescript
{
  type: "ChannelCreate";
  version: 1;
  serverId: string;
  channelId: string;
  channelSlug: string;
  name: string;
  description: string;
  encrypted: boolean;
  createdBy: string; // userId
  timestamp: number;

  // If encrypted, include key distribution
  encryptionKey: null | {
    version: number;
    encryptedFor: {
      [userId: string]: string; // Encrypted with each member's K_id
    };
  };

  // Signature by creator's K_id
  signature: string;
}
```

**Validation:**

1. Verify `signature` using creator's K_id public key
2. Check creator is owner or maintainer
3. Create channel in server

---

### Message Records

#### MessageSend

Signed by `K_dev` (device key).

```typescript
{
  type: "MessageSend";
  version: 1;
  messageId: string;
  conversationId: string | null; // For DMs
  channelId: string | null; // For server channels
  senderId: string; // userId
  deviceId: string;
  timestamp: number;

  // Plaintext (if not encrypted) OR ciphertext (if encrypted)
  content: string | null;
  ciphertext: string | null;
  nonce: string | null;

  // Optional
  replyTo: string | null; // messageId
  attachments: Array<{
    type: "image" | "file";
    url: string;
    name: string;
    size: number;
  }>;

  // Signature by sender's K_dev
  signature: string;
}
```

**Validation:**

1. Verify `signature` using sender's device public key
2. Check device is authorized (not revoked)
3. If encrypted, decrypt using conversation/channel key
4. Add message to conversation/channel

---

#### MessageEdit

Signed by `K_dev` (device key of original sender).

```typescript
{
  type: "MessageEdit";
  version: 1;
  messageId: string;
  editedBy: string; // userId (must be original sender)
  deviceId: string;
  timestamp: number;

  // New content (encrypted if original was encrypted)
  newContent: string | null;
  newCiphertext: string | null;
  nonce: string | null;

  // Signature by sender's K_dev
  signature: string;
}
```

**Validation:**

1. Verify `signature` using sender's device public key
2. Check `editedBy` matches original sender
3. Update message content

---

#### MessageDelete

Signed by `K_dev` (device key of sender) OR `K_id` (if moderator).

```typescript
{
  type: "MessageDelete";
  version: 1;
  messageId: string;
  deletedBy: string; // userId
  deviceId: string;
  timestamp: number;
  reason: string | null; // Optional moderation reason

  // Signature by deleter's K_dev or K_id
  signature: string;
}
```

**Validation:**

1. Verify `signature` using deleter's key
2. Check deleter is sender OR moderator
3. Mark message as deleted

---

## Conflict Resolution

GUN uses CRDTs (Conflict-free Replicated Data Types) for eventual consistency. Peerion follows these conventions:

### Last-Write-Wins (LWW)

For fields like `displayName`, `serverName`, etc:

- Highest `timestamp` wins
- If timestamps are equal, lexicographically higher signature wins (deterministic)

### Add-Wins (for sets)

For member lists, device lists, etc:

- Additions always win over absence
- Removals must be explicit (revocation records)

### Signature-Based Authority

For permission-granting operations:

- Only accept records with valid signatures from authorized keys
- Invalid signatures are ignored, not merged

---

## Versioning

**Current Version:** 1

Future versions of this protocol will be backwards-compatible where possible. Clients should:

- Ignore unknown record types
- Validate `version` field before processing
- Support at least the last 2 major protocol versions

---

## Implementation Notes

### Client Responsibilities

Clients MUST:

- Verify all signatures before trusting data
- Check device revocation status before accepting signatures
- Validate role permissions for server operations
- Encrypt sensitive data client-side
- Never transmit private keys

### Relay Node Responsibilities

Relay nodes SHOULD:

- Accept and store all data (they can't validate without keys)
- Replicate to other peers
- Rate-limit writes to prevent spam
- Optionally filter known-malicious data (but not validate crypto)

Relay nodes MUST NOT:

- Decrypt any encrypted data
- Forge signatures
- Modify records in transit

---

This protocol is designed for future extension. New record types can be added without breaking existing clients, as long as they follow the common signature and validation patterns.
