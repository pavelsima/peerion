/**
 * @peerion/protocol/ids
 *
 * This module defines branded types for various identifiers used in the system,
 * along with helper functions to generate or validate them.
 */

// --------------------------------------------------------------------------
// Branded Types Helper
// --------------------------------------------------------------------------

declare const brand: unique symbol;
export type Branded<T, B> = T & { [brand]: B };

// --------------------------------------------------------------------------
// Core IDs
// --------------------------------------------------------------------------

/**
 * User ID: `user:<key-type>:<public-key-base64>`
 * Derived from the user's identity public key (K_id).
 */
export type UserId = Branded<string, "UserId">;

/**
 * Server ID: `server:<uuid>`
 * Randomly generated UUID v4 for new servers.
 */
export type ServerId = Branded<string, "ServerId">;

/**
 * Channel ID: `channel:<server-id>:<channel-slug>`
 * Scoped to a server, unique within the network.
 */
export type ChannelId = Branded<string, "ChannelId">;

/**
 * Device ID: `device:<hash-of-device-public-key>`
 * Derived from the device's public key (K_dev).
 */
export type DeviceId = Branded<string, "DeviceId">;

/**
 * Conversation ID: `conversation:<sorted-user-ids>` (for DMs)
 * or `conversation:<creator-id>:<uuid>` (for group DMs)
 */
export type ConversationId = Branded<string, "ConversationId">;

/**
 * Message ID: `msg:<timestamp>:<sender-id>:<nonce>`
 * Timestamp + Sender + Random Nonce.
 */
export type MessageId = Branded<string, "MessageId">;

/**
 * Invite Code/ID: `invite:<random-code>`
 * Usually a short random string or UUID.
 */
export type InviteId = Branded<string, "InviteId">;

// --------------------------------------------------------------------------
// Enums
// --------------------------------------------------------------------------

export type ServerType = "public" | "private";

export type ServerRole = "owner" | "maintainer" | "member";

export type MessageType = "text" | "image" | "file" | "system";

export type KeyType = "ed25519"; // Extensible for future types

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

/**
 * Checks if a string looks like a valid User ID.
 * Does NOT verify the cryptographic validity of the key.
 */
export function isUserId(id: string): id is UserId {
  return id.startsWith("user:");
}

/**
 * Checks if a string looks like a valid Server ID.
 */
export function isServerId(id: string): id is ServerId {
  return id.startsWith("server:");
}

/**
 * Checks if a string looks like a valid Channel ID.
 */
export function isChannelId(id: string): id is ChannelId {
  return id.startsWith("channel:");
}

/**
 * Sorts two User IDs deterministically.
 * Useful for generating DM Conversation IDs.
 */
export function sortUserIds(a: UserId, b: UserId): [UserId, UserId] {
  return a < b ? [a, b] : [b, a];
}

/**
 * Builds a deterministic Conversation ID for a 1-on-1 DM.
 * Format: `conversation:user:A_user:B` (sorted)
 */
export function buildDmConversationId(userA: UserId, userB: UserId): ConversationId {
  const [first, second] = sortUserIds(userA, userB);
  return `conversation:${first}_${second}` as ConversationId;
}

/**
 * Parses a DM conversation ID to get participants.
 * Returns null if format is invalid.
 */
export function parseDmConversationId(
  convId: ConversationId
): [UserId, UserId] | null {
  if (!convId.startsWith("conversation:user:")) return null;
  const parts = convId.replace("conversation:", "").split("_user:");
  if (parts.length !== 2) return null;
  
  // Re-add prefix stripped by split
  const userA = ("user:" + parts[0]) as UserId;
  const userB = ("user:" + parts[1]) as UserId;
  
  return [userA, userB];
}
