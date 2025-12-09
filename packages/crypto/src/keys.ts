import type {
  RootKey,
  RecoverySeed,
  IdentityKeyPair,
  DeviceKeyPair,
} from "./types.js";
import * as ed25519 from "@noble/ed25519";
import { bytesToBase64 } from "./helpers.js";

/**
 * Generates a new random recovery seed.
 * 
 * TODO: Implement BIP39 mnemonic generation for better UX.
 * For now, generates 32 random bytes and encodes as base64.
 */
export function generateRecoverySeed(): RecoverySeed {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return {
    phrase: bytesToBase64(bytes),
  };
}

/**
 * Derives the Root Key from a recovery seed.
 * This should be a deterministic process.
 * 
 * TODO: Use proper HKDF-based derivation instead of simple SHA-256.
 * TODO: Add salt/info parameters for domain separation.
 */
export async function deriveRootKeyFromSeed(seed: RecoverySeed): Promise<RootKey> {
  const encoder = new TextEncoder();
  const seedBytes = encoder.encode(seed.phrase);
  
  // Use SHA-256 for now (simple but deterministic)
  const hashBuffer = await crypto.subtle.digest("SHA-256", seedBytes);
  
  return {
    kind: "root",
    bytes: new Uint8Array(hashBuffer),
  };
}

/**
 * Generates a new identity key pair using Ed25519.
 * The identity key is used for signing user-level operations.
 */
export async function generateIdentityKeyPair(): Promise<IdentityKeyPair> {
  const privateKey = ed25519.utils.randomPrivateKey();
  const publicKey = await ed25519.getPublicKeyAsync(privateKey);
  
  return {
    publicKey,
    privateKey,
  };
}

/**
 * Generates a new device key pair using Ed25519.
 * Device keys are used for signing device-level operations.
 */
export async function generateDeviceKeyPair(): Promise<DeviceKeyPair> {
  const privateKey = ed25519.utils.randomPrivateKey();
  const publicKey = await ed25519.getPublicKeyAsync(privateKey);
  
  return {
    publicKey,
    privateKey,
  };
}
