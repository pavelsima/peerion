/**
 * @peerion/protocol/types
 *
 * Core data structures for users, servers, channels, and messages.
 */

import type {
  UserId,
  DeviceId,
  ServerId,
  ChannelId,
  ConversationId,
  MessageId,
  ServerRole,
  ServerType,
  MessageType,
  InviteId,
} from "./ids.js";

// --------------------------------------------------------------------------
// User & Account
// --------------------------------------------------------------------------

/**
 * Public profile information for a user.
 */
export interface UserProfile {
  displayName: string;
  avatar?: string; // URL or data URI
  bio?: string;
  createdAt: number; // timestamp ms
}

/**
 * Encrypted identity blob stored in GUN.
 * Contains the private K_id encrypted with the user's password.
 */
export interface EncryptedIdentity {
  version: number;
  kdf: "argon2id" | "pbkdf2";
  kdfParams: {
    memory?: number;
    iterations?: number;
    parallelism?: number;
    [key: string]: unknown;
  };
  salt: string; // base64
  ciphertext: string; // base64
  nonce: string; // base64
  authTag: string; // base64
  rootSignature: string; // base64 (signed by K_root)
}

/**
 * Device metadata and certificate.
 */
export interface DeviceRecord {
  deviceId: DeviceId;
  userId: UserId;
  publicKey: string; // base64 K_dev public key
  deviceName: string;
  addedAt: number; // timestamp ms
  
  certificate: {
    signature: string; // base64 (signed by K_id)
    claims: {
      canSign: boolean;
      canEncrypt: boolean;
      validUntil: number | null;
    };
  };

  revoked: null | {
    at: number;
    by: "root";
    signature: string;
  };
}

/**
 * Top-level structure for a user node in the graph.
 */
export interface UserRecord {
  id: UserId;
  profile: UserProfile;
  encryptedIdentity: EncryptedIdentity;
  // Note: devices, servers, conversations are typically stored as sub-collections in graph
}

// --------------------------------------------------------------------------
// Server
// --------------------------------------------------------------------------

export interface ServerSettings {
  name: string;
  description: string;
  type: ServerType;
  icon?: string;
  createdAt: number;
  createdBy: UserId;
  owner: UserId;
  inviteSettings: {
    membersCanInvite: boolean;
    requireApproval: boolean;
  };
}

export interface ServerMember {
  userId: UserId;
  serverId: ServerId;
  joinedAt: number;
  role: ServerRole;
  // joinRecord and invitation details stored separately or linked
}

export interface ServerRecord {
  id: ServerId;
  settings: ServerSettings;
}

// --------------------------------------------------------------------------
// Channel
// --------------------------------------------------------------------------

export interface ChannelRecord {
  id: ChannelId;
  serverId: ServerId;
  name: string;
  slug: string;
  description: string;
  type: "text"; // Future: voice, video
  encrypted: boolean;
  createdAt: number;
  createdBy: UserId;

  /**
   * If encrypted, contains keys for members.
   */
  encryptionKey: null | {
    version: number;
    encryptedFor: Record<UserId, string>; // UserId -> encrypted key base64
  };
}

// --------------------------------------------------------------------------
// Conversation (DM)
// --------------------------------------------------------------------------

export interface ConversationMetadata {
  participants: UserId[];
  createdAt: number;
  type: "dm" | "group-dm";
}

export interface ConversationRecord {
  id: ConversationId;
  metadata: ConversationMetadata;
  
  encryptionKey: {
    version: number;
    /** Null for 1-1 DMs (computed via ECDH) */
    sharedSecret: null;
    /** Present for group DMs */
    groupKey: null | {
      encryptedFor: Record<UserId, string>;
    };
  };
}

// --------------------------------------------------------------------------
// Message
// --------------------------------------------------------------------------

/**
 * Generic message record for both Channels and DMs.
 */
export interface MessageRecord {
  id: MessageId;
  type: MessageType;
  
  // Context
  conversationId: ConversationId | null;
  channelId: ChannelId | null;
  
  // Sender
  senderId: UserId;
  deviceId: DeviceId;
  
  timestamp: number;

  // Content (Mutual exclusive: content VS ciphertext)
  content: string | null;
  ciphertext: string | null;
  nonce: string | null;

  // Signature
  signature: string; // base64 (signed by K_dev)

  // Relationships
  replyTo: MessageId | null;
  
  // Edits/Deletions (tombstones or updates)
  edited: null | {
    at: number;
    signature: string;
  };
  deleted: null | {
    at: number;
    signature: string;
    reason?: string;
  };

  /**
   * Optional attachments (images, files)
   */
  attachments?: Array<{
    type: "image" | "file";
    url: string;
    name: string;
    size: number;
  }>;
}

// --------------------------------------------------------------------------
// Invites
// --------------------------------------------------------------------------

export interface InviteRecord {
  code: InviteId; // The code itself is the ID
  serverId: ServerId;
  createdBy: UserId;
  createdAt: number;
  expiresAt: number | null;
  maxUses: number | null;
  uses: number;
  revoked: boolean;
  signature: string; // base64 (signed by creator's K_id)
}
