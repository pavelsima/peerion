import type { UserId, DeviceId } from "@peerion/protocol";

// ----------------------------------------------------------------------------
// Key Containers
// ----------------------------------------------------------------------------

export interface RootKey {
  /** opaque binary representation or key handle */
  readonly kind: "root";
  readonly bytes: Uint8Array;
}

export interface IdentityKeyPair {
  readonly publicKey: Uint8Array;
  readonly privateKey: Uint8Array;
}

export interface DeviceKeyPair {
  readonly publicKey: Uint8Array;
  readonly privateKey: Uint8Array;
}

// ----------------------------------------------------------------------------
// Encryption / Signatures
// ----------------------------------------------------------------------------

export interface PasswordEncryptedBlob {
  /** algorithm id, e.g. "argon2id-aes256-gcm" */
  algo: string;
  /** salt used for key derivation (base64) */
  salt: string;
  /** additional params, e.g. iterations, memory cost, etc. */
  params?: Record<string, unknown>;
  /** base64 encoded ciphertext */
  ciphertext: string;
  /** optional nonce/iv (base64) */
  nonce?: string;
  /** optional auth tag (base64) */
  authTag?: string;
}

export interface Signature {
  /** algorithm id, e.g. "ed25519" */
  algo: string;
  /** base64 encoded signature */
  value: string;
}

// ----------------------------------------------------------------------------
// Recovery / Backup
// ----------------------------------------------------------------------------

export interface RecoverySeed {
  /** Human friendly representation (e.g. BIP39 mnemonic words) */
  phrase: string;
}

export interface EncryptedBackup {
  /** Version of the backup format */
  formatVersion: number;
  /** The encrypted payload containing the RootKey or other sensitive data */
  encryptedPayload: PasswordEncryptedBlob;
}

// ----------------------------------------------------------------------------
// Protocol Helpers
// ----------------------------------------------------------------------------

// Note: SignedRecord is now defined in signatures.ts to avoid circular dependencies
// and to keep crypto-layer signing independent from protocol-level user IDs.
