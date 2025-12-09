/**
 * @peerion/protocol/events
 *
 * Immutable event records representing state changes.
 * These are stored in GUN and strictly validated.
 */

import type {
  UserId,
  DeviceId,
  ServerId,
  ChannelId,
  ConversationId,
  MessageId,
  InviteId,
  ServerRole,
  ServerType,
  MessageType,
} from "./ids.js";
import type { EncryptedIdentity, ServerSettings } from "./types.js";

// --------------------------------------------------------------------------
// Base Event
// --------------------------------------------------------------------------

export interface BaseEvent {
  type: string;
  version: 1;
  timestamp: number;
  signature: string; // base64
}

// --------------------------------------------------------------------------
// Account Events
// --------------------------------------------------------------------------

/**
 * Signed by K_root
 */
export interface PasswordChangeRecord extends BaseEvent {
  type: "PasswordChange";
  userId: UserId;
  
  newEncryptedIdentity: EncryptedIdentity;
  
  rootSignature: string; // Signed by K_root
}

/**
 * Signed by K_id
 */
export interface DeviceCertificateRecord extends BaseEvent {
  type: "DeviceCertificate";
  userId: UserId;
  deviceId: DeviceId;
  devicePublicKey: string; // base64
  deviceName: string;
  
  claims: {
    canSign: boolean;
    canEncrypt: boolean;
    validUntil: number | null;
  };

  signature: string; // Signed by K_id
}

/**
 * Signed by K_root
 */
export interface DeviceRevocationRecord extends BaseEvent {
  type: "DeviceRevoke";
  userId: UserId;
  deviceId: DeviceId;
  reason?: string;
  
  rootSignature: string; // Signed by K_root
}

// --------------------------------------------------------------------------
// Server Events
// --------------------------------------------------------------------------

/**
 * Signed by Creator's K_id
 */
export interface ServerCreateRecord extends BaseEvent {
  type: "ServerCreate";
  serverId: ServerId;
  creatorId: UserId;
  
  settings: ServerSettings;
}

/**
 * Signed by Joiner's K_id
 */
export interface ServerJoinRecord extends BaseEvent {
  type: "ServerJoin";
  serverId: ServerId;
  userId: UserId;

  /**
   * Required for private servers.
   */
  inviteCode: null | {
    code: InviteId;
    createdBy: UserId;
    createdAt: number;
    signature: string; // Signed by inviter's K_id
  };
}

/**
 * Signed by Owner's K_id
 */
export interface RoleChangeRecord extends BaseEvent {
  type: "RoleChange";
  serverId: ServerId;
  targetUserId: UserId;
  oldRole: ServerRole;
  newRole: ServerRole;
}

/**
 * Signed by Owner or Maintainer's K_id
 */
export interface ServerSettingsUpdateRecord extends BaseEvent {
  type: "ServerSettingsUpdate";
  serverId: ServerId;
  updatedBy: UserId;

  updates: Partial<Omit<ServerSettings, "createdAt" | "createdBy" | "owner">>;
}

/**
 * Signed by Creator's K_id
 */
export interface InviteCreateRecord extends BaseEvent {
  type: "InviteCreate";
  serverId: ServerId;
  inviteCode: InviteId;
  createdBy: UserId;
  expiresAt: number | null;
  maxUses: number | null;
}

// --------------------------------------------------------------------------
// Channel Events
// --------------------------------------------------------------------------

/**
 * Signed by Creator's K_id
 */
export interface ChannelCreateRecord extends BaseEvent {
  type: "ChannelCreate";
  serverId: ServerId;
  channelId: ChannelId;
  channelSlug: string;
  name: string;
  description: string;
  encrypted: boolean;
  createdBy: UserId;

  encryptionKey: null | {
    version: number;
    encryptedFor: Record<UserId, string>;
  };
}

// --------------------------------------------------------------------------
// Message Events
// --------------------------------------------------------------------------

/**
 * Signed by Sender's K_dev
 */
export interface MessageSendRecord extends BaseEvent {
  type: "MessageSend";
  messageId: MessageId;
  conversationId: ConversationId | null;
  channelId: ChannelId | null;
  senderId: UserId;
  deviceId: DeviceId;

  // Payload
  content: string | null;
  ciphertext: string | null;
  nonce: string | null;

  replyTo: MessageId | null;
  attachments: Array<{
    type: "image" | "file";
    url: string;
    name: string;
    size: number;
  }>;
}

/**
 * Signed by Sender's K_dev
 */
export interface MessageEditRecord extends BaseEvent {
  type: "MessageEdit";
  messageId: MessageId;
  editedBy: UserId; // Must be original sender
  deviceId: DeviceId;

  newContent: string | null;
  newCiphertext: string | null;
  nonce: string | null;
}

/**
 * Signed by Sender's K_dev OR Moderator's K_id
 */
export interface MessageDeleteRecord extends BaseEvent {
  type: "MessageDelete";
  messageId: MessageId;
  deletedBy: UserId;
  deviceId: DeviceId;
  reason: string | null;
}
