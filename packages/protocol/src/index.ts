/**
 * @peerion/protocol
 *
 * Shared TypeScript types and interfaces for the Peerion protocol.
 * This package defines the data structures used across client and server.
 * 
 * CURRENT STATUS:
 * - Implemented: Core IDs (UserId, ServerId, etc.), Enums (ServerRole, etc.),
 *   Data Structures (UserRecord, ServerRecord, etc.), and Event Records (BaseEvent, PasswordChangeRecord, etc.).
 * - TODO: Add runtime validation helpers (e.g. Zod schemas) if needed in future.
 */

export * from "./ids.js";
export * from "./types.js";
export * from "./events.js";

// Version constant
export const PROTOCOL_VERSION = 1;
