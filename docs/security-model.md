# Security Model

## Overview

Peerion's security model is built on **cryptographic primitives** rather than trusted infrastructure. The core principle: **code and mathematics enforce security, not policies or servers**.

## Threat Model

### What We Protect Against

#### 1. Malicious Relay Nodes

**Threat:** A GUN relay node operator tries to:

- Read plaintext messages
- Impersonate users
- Forge permissions
- Alter message history

**Protection:**

- All sensitive data is encrypted client-side before being sent to relay nodes
- Nodes only see ciphertext, signatures, and metadata
- Identity is cryptographic (public keys), not server-assigned
- All records are signed; nodes cannot forge valid signatures
- Clients verify all signatures locally

**Result:** Relay nodes are untrusted. Even if every relay is malicious, they cannot read messages or forge identities.

#### 2. Malicious Custom Clients

**Threat:** A user builds a modified client that tries to:

- Promote themselves to server admin
- Modify settings they don't have permission for
- Revoke devices they don't own
- Change another user's password

**Protection:**

- All permission-granting operations require signatures from authorized keys
- Other clients verify signatures on every operation
- A malicious client can write invalid records to GUN, but they'll be ignored
- Cannot forge signatures without the private key

**Result:** Client-side validation ensures malicious clients can only affect their own data, not others'.

#### 3. Lost or Stolen Devices

**Threat:** Device is lost, stolen, or compromised.

**Protection:**

- Each device has its own `K_dev` key
- Password-protected login required to decrypt `K_id`
- Device can be revoked using root key `K_root`
- After revocation, other clients reject signatures from that device

**Result:** User can revoke compromised device and regain security.

#### 4. Forgotten Password

**Threat:** User forgets their password.

**Protection:**

- User has recovery seed (12-24 words) stored offline
- Recovery seed can derive `K_root`
- `K_root` can set a new password

**Result:** User can always recover account with recovery seed, no central authority needed.

### What We Don't (Yet) Fully Protect Against

#### 1. Compromised End-User Device

If malware runs on user's device:

- Can steal `K_id` and `K_dev` from memory while decrypted
- Can keylog passwords
- Can steal recovery seed if stored digitally

**Mitigations (future):**

- Hardware security modules (HSM) or platform keychains
- Secure enclaves on mobile devices
- Warn users to store recovery seed physically, not digitally

#### 2. Advanced Traffic Analysis

Relay nodes can see:

- When users are online
- Message timing and sizes
- Which servers a user is in (if not using Tor)

**Mitigations (future):**

- Tor/I2P integration
- Dummy traffic to obscure patterns
- Cover traffic for anonymous browsing

#### 3. Denial of Service

Malicious actors could:

- Spam relay nodes with junk data
- Flood channels with encrypted spam

**Mitigations:**

- Rate limiting at relay nodes
- Proof-of-work for writes (future)
- Reputation systems
- Client-side filtering

#### 4. Social Engineering

Users could be tricked into:

- Sharing recovery seeds
- Installing malicious clients
- Revealing passwords

**Mitigations:**

- User education in UI
- Warnings for sensitive operations
- No password reset via email (reduces phishing surface)

## Key Hierarchy (Detailed)

### 1. Recovery Seed

**Format:** 12-24 word BIP39 mnemonic
**Example:** `witch collapse practice feed shame open despair creek road again ice least`

**Properties:**

- Generated on account creation
- User MUST write down and store physically (paper, metal plate)
- NEVER stored digitally or in GUN
- NEVER transmitted over network
- Can regenerate all keys

**Responsibilities:**

- Ultimate account recovery
- Derives `K_root` when needed

**Risks:**

- If lost: Account can never be recovered from catastrophic device loss
- If stolen: Attacker has full account control

**Best Practices:**

- Write on paper, store in safe place
- Consider splitting across multiple secure locations
- Never photograph or store in cloud
- Test recovery process after creation

---

### 2. K_root (Offline Root Key)

**Type:** Ed25519 or similar signing keypair
**Derivation:** `K_root = KDF(recovery_seed, "root")`

**Properties:**

- NEVER stored persistently on any device
- NEVER stored in GUN
- Only reconstructed temporarily when needed
- Immediately zeroed from memory after use

**Responsibilities:**

- Sign password changes
- Sign device additions/revocations
- Sign recovery seed rotations
- Sign account deletions

**Operations requiring K_root:**

```typescript
// Pseudocode
function changePassword(recoverySeed: string, newPassword: string) {
  const K_root = deriveRootKey(recoverySeed); // Temporary

  const newEncryptedIdentity = encryptWithPassword(K_id, newPassword);
  const record = {
    type: "PasswordChange",
    timestamp: Date.now(),
    newEncryptedIdentity,
    signature: sign(K_root, newEncryptedIdentity),
  };

  gun.put(record);
  memoryZero(K_root); // Clear immediately
}
```

**Security Properties:**

- No single device compromise can change password
- Attacker needs physical access to recovery seed
- Operations are rare (password changes, device management)

---

### 3. K_id (Identity Key)

**Type:** Ed25519 or Curve25519 keypair
**Derivation:** Generated randomly on account creation (not derived from seed)
**Public Key:** Serves as user ID (e.g., `user:ed25519:Abc123...`)

**Properties:**

- Stored encrypted with password in GUN
- Decrypted to memory when user logs in
- Remains in memory during session
- Used for routine operations

**Storage:**

```typescript
// In GUN at users[userId].encryptedIdentity
{
  version: 1,
  kdf: "argon2id",
  kdfParams: { memory: 65536, iterations: 3, parallelism: 4 },
  salt: "<random-salt>",
  ciphertext: "<encrypted-K_id-private-key>",
  nonce: "<encryption-nonce>",
  authTag: "<authentication-tag>",
  rootSignature: "<signature-from-K_root>" // Proves root authorized this
}
```

**Responsibilities:**

- User identity verification
- Sign server joins
- Sign message sends
- Sign device certificates
- ECDH key exchange for E2EE

**Security Properties:**

- Password-protected (offline attacks require breaking KDF)
- Can be re-encrypted with new password via K_root
- Compromise requires both stolen encrypted data AND password

---

### 4. K_dev (Device Keys)

**Type:** Ed25519 or similar signing keypair per device
**Derivation:** Generated randomly on each device
**Identification:** `deviceId = hash(K_dev.publicKey)`

**Properties:**

- Stored locally on device (in OS keychain if available)
- One per device
- Can be revoked by K_root

**Certificate Storage:**

```typescript
// In GUN at users[userId].devices[deviceId]
{
  deviceId: "<device-id>",
  publicKey: "<K_dev-public-key>",
  deviceName: "Pavel's MacBook",
  addedAt: 1234567890,
  certificate: {
    signature: "<signed-by-K_id>", // Proves user authorized this device
    claims: {
      canSign: true,
      canEncrypt: true,
      validUntil: null // null = indefinite
    }
  },
  revoked: null // or { at: timestamp, by: "root" }
}
```

**Responsibilities:**

- Sign routine actions (messages, reactions, etc.)
- Lower-privilege operations
- Device-specific actions

**Security Properties:**

- Compromise of one device doesn't compromise others
- Can be revoked remotely via K_root
- Other clients verify device certificates before trusting signatures

---

## Account Control Rules

### Operations and Required Keys

| Operation             | Required Key      | Rationale                                   |
| --------------------- | ----------------- | ------------------------------------------- |
| Login                 | Password → K_id   | Normal authentication                       |
| Send message          | K_dev             | Routine operation                           |
| Join server           | K_id              | Identity-level action                       |
| Create server         | K_id              | Identity-level action                       |
| Change password       | K_root            | Prevents single device compromise           |
| Add device            | K_id              | User can add device after login             |
| Revoke device         | K_root            | Prevents compromised device from persisting |
| Promote to maintainer | K_id (owner only) | Server permission                           |
| Delete account        | K_root            | Irreversible, requires root                 |
| Rotate recovery seed  | K_root            | Ultimate security operation                 |

### Why No Device Alone Can Control Account

**Problem:** If any device has permanent full control:

- Stolen device = stolen account forever
- Compromised device can lock out legitimate user
- No recovery from device malware

**Solution:** Offline root key

- No device stores K_root
- Critical operations require recovery seed
- User must have physical access to seed (offline backup)
- Attacker must steal both device AND seed

**Trade-off:**

- Less convenient (need seed for password changes)
- More secure (no remote account takeover)

## Server Permission Model

### Role Hierarchy

```
Owner
  │
  ├─ Can modify all settings
  ├─ Can add/remove maintainers
  ├─ Can kick/ban anyone
  └─ Can delete server

Maintainer
  │
  ├─ Can modify settings (not maintainer list)
  ├─ Can create/delete channels
  ├─ Can kick members (not ban)
  └─ Cannot remove owner or other maintainers

Member
  │
  ├─ Can read all settings
  ├─ Can post messages
  ├─ Can create invites (if allowed by settings)
  └─ Can leave server
```

### Cryptographic Enforcement

Every permission-granting operation is signed:

```typescript
// Example: Owner promotes user to maintainer
{
  type: "RoleChange",
  serverId: "server:abc123",
  targetUserId: "user:xyz789",
  newRole: "maintainer",
  timestamp: 1234567890,
  signature: "<signed-by-owner-K_id>"
}
```

When clients receive this record:

1. Check `serverId` matches expected server
2. Look up current owner of server
3. Verify `signature` matches owner's public key
4. If valid: apply role change
5. If invalid: ignore record

**Why this works:**

- Only owner has owner's private key
- Signature cannot be forged without private key
- Even malicious relay nodes cannot forge this

### Public vs. Private Servers

#### Public Server

- `serverSettings.type = "public"`
- Join record:

```typescript
{
  type: "ServerJoin",
  userId: "user:abc123",
  serverId: "server:xyz789",
  timestamp: 1234567890,
  signature: "<signed-by-user-K_id>",
  inviteCode: null // Not required for public
}
```

#### Private Server

- `serverSettings.type = "private"`
- Join record:

```typescript
{
  type: "ServerJoin",
  userId: "user:abc123",
  serverId: "server:xyz789",
  timestamp: 1234567890,
  signature: "<signed-by-user-K_id>",
  inviteCode: {
    code: "invite:qwerty",
    createdBy: "user:inviter",
    createdAt: 1234567800,
    signature: "<signed-by-inviter-K_id>"
  }
}
```

Clients validate:

1. User signature is valid
2. Invite code signature is valid
3. Inviter was a member at time of invite creation
4. Invite hasn't been revoked

**Any member can create invites** if server settings allow it. This is different from Discord (where only certain roles can invite). Rationale:

- Private servers are often small, trusted groups
- Members should be able to grow community
- Settings can restrict if needed
- Invites are traceable (signed by creator)

## Encryption Details

### Message Encryption

**DMs (1-on-1):**

1. Perform ECDH: `sharedSecret = ECDH(K_id_alice, K_id_bob)`
2. Derive key: `conversationKey = KDF(sharedSecret, conversationId)`
3. Encrypt: `ciphertext = XSalsa20Poly1305(plaintext, conversationKey, nonce)`

**Group DMs & Encrypted Channels:**

1. Creator generates random `groupKey`
2. For each member: `encryptedGroupKey[memberId] = Encrypt(groupKey, member_K_id_public)`
3. Distribute encrypted keys
4. Messages: `ciphertext = XSalsa20Poly1305(plaintext, groupKey, nonce)`

**Key Rotation (when members leave):**

1. Generate new `groupKey2`
2. Re-encrypt for remaining members
3. Announce key rotation in channel
4. Old messages stay encrypted with old key (forward secrecy)

### Metadata Leakage

Even with E2EE, some metadata is visible:

- Message timestamps (approximate)
- Message sizes (ciphertext length ≈ plaintext length + overhead)
- Who is messaging whom (in DMs)
- Which channels are active

**Mitigations (future):**

- Padding to fixed message sizes
- Dummy messages to obscure timing
- Mix networks for metadata privacy

## Attack Scenarios

### Scenario 1: Relay Node Tries to Read Messages

**Attack:** Operator of a GUN relay node dumps database and tries to read messages.

**Result:** All they see is:

- Ciphertext (looks like random bytes)
- Signatures (proves who sent it, but not content)
- Metadata (timestamps, message IDs)

**Why it fails:** No keys are stored in GUN. All encryption is client-side.

---

### Scenario 2: Malicious Client Tries to Promote Itself

**Attack:** User modifies client code to create a `RoleChange` record promoting themselves to owner.

**Result:**

```typescript
{
  type: "RoleChange",
  serverId: "server:abc123",
  targetUserId: "user:attacker",
  newRole: "owner",
  timestamp: 1234567890,
  signature: "<signed-by-attacker-K_id>" // Wrong key!
}
```

Other clients:

1. Fetch current owner's public key
2. Try to verify signature with owner's key
3. Verification fails (signature was made with attacker's key)
4. Reject record

**Why it fails:** Cannot forge signature without owner's private key.

---

### Scenario 3: Stolen Device

**Attack:** Attacker steals device with logged-in app.

**Risk:** Attacker can use the device while it's logged in.

**Mitigation:**

1. Legitimate user uses recovery seed on different device
2. Derives K_root
3. Revokes stolen device:

```typescript
{
  type: "DeviceRevoke",
  deviceId: "stolen-device-id",
  timestamp: 1234567890,
  signature: "<signed-by-K_root>"
}
```

4. Other clients stop accepting signatures from that device

**Result:** Stolen device can no longer send messages or perform actions.

---

### Scenario 4: Phishing for Recovery Seed

**Attack:** Fake website or client asks user to "verify" their recovery seed.

**Risk:** If user enters seed, attacker gains full account control.

**Mitigations:**

- Educate users: Never enter seed except in trusted client
- Warn prominently in UI
- No legitimate service will ever ask for seed
- Consider seed entry only via air-gapped process

---

## Best Practices for Users

### Account Creation

1. Generate recovery seed
2. Write it down on paper (don't screenshot)
3. Store in safe place (consider fire-proof safe)
4. Optionally, split across multiple locations
5. Test recovery before trusting

### Daily Use

1. Use strong, unique password
2. Enable device lock/encryption
3. Only install Peerion from trusted sources
4. Don't install unknown plugins or modified clients

### Device Management

1. Periodically review device list
2. Revoke devices you no longer use
3. If device is lost, revoke immediately

### Recovery Seed

1. NEVER store digitally (no photos, no cloud)
2. NEVER share with anyone (no support staff)
3. Consider metal backup (fire/water resistant)
4. If seed is compromised, rotate immediately

---

This security model prioritizes **user sovereignty** and **cryptographic security** over convenience. There is no "reset password via email" because that would centralize trust. Users must take responsibility for their recovery seeds, but in return, they get true ownership of their accounts.
