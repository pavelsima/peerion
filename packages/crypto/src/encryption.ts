import type {
  RootKey,
  EncryptedBackup,
  IdentityKeyPair,
  PasswordEncryptedBlob,
} from "./types.js";
import * as ed25519 from "@noble/ed25519";
import { bytesToBase64, base64ToBytes, utf8Encode } from "./helpers.js";

/**
 * Internal helper: Derives an AES-GCM key from a password using PBKDF2.
 * 
 * @param password - User password
 * @param saltBytes - Random salt (16 bytes recommended)
 * @param iterations - PBKDF2 iterations (150000 recommended minimum)
 * @returns CryptoKey suitable for AES-GCM encryption/decryption
 */
async function deriveKeyFromPassword(
  password: string,
  saltBytes: Uint8Array,
  iterations = 150000
): Promise<CryptoKey> {
  const passwordBytes = utf8Encode(password);
  
  // Import password as key material
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    passwordBytes,
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  // Derive AES-GCM key
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Creates an encrypted backup of the root key, protected with a user-chosen passphrase.
 * 
 * TODO: Require strong passphrase (separate from login password).
 * TODO: Consider adding passphrase strength meter in UI.
 */
export async function createEncryptedRootBackup(
  rootKey: RootKey,
  passphrase: string,
): Promise<EncryptedBackup> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const nonceBytes = crypto.getRandomValues(new Uint8Array(12));
  const iterations = 150000;

  const key = await deriveKeyFromPassword(passphrase, saltBytes, iterations);
  
  // Encrypt the root key bytes
  const ciphertextBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonceBytes },
    key,
    rootKey.bytes
  );

  return {
    formatVersion: 1,
    encryptedPayload: {
      algo: "pbkdf2-aes-256-gcm",
      salt: bytesToBase64(saltBytes),
      nonce: bytesToBase64(nonceBytes),
      params: { iterations, hash: "SHA-256" },
      ciphertext: bytesToBase64(new Uint8Array(ciphertextBuffer)),
    },
  };
}

/**
 * Restores a root key from an encrypted backup and passphrase.
 * 
 * @throws Error if passphrase is incorrect or backup is corrupted
 */
export async function restoreRootKeyFromBackup(
  backup: EncryptedBackup,
  passphrase: string,
): Promise<RootKey> {
  const { encryptedPayload } = backup;
  
  const saltBytes = base64ToBytes(encryptedPayload.salt);
  const nonceBytes = encryptedPayload.nonce 
    ? base64ToBytes(encryptedPayload.nonce) 
    : new Uint8Array(12);
  const iterations = typeof encryptedPayload.params?.iterations === "number"
    ? encryptedPayload.params.iterations
    : 150000;

  const key = await deriveKeyFromPassword(passphrase, saltBytes, iterations);
  const ciphertextBytes = base64ToBytes(encryptedPayload.ciphertext);

  try {
    const plaintextBuffer = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: nonceBytes },
      key,
      ciphertextBytes
    );

    return {
      kind: "root",
      bytes: new Uint8Array(plaintextBuffer),
    };
  } catch (err) {
    throw new Error("Failed to restore root key: incorrect passphrase or corrupted backup");
  }
}

/**
 * Encrypts the identity private key using a password-based key.
 * Result is what will be stored in GUN as encIdentity.
 * 
 * TODO: Consider using Argon2id instead of PBKDF2 for better resistance to GPU attacks.
 * TODO: Make iteration count configurable based on device performance.
 */
export async function encryptIdentityPrivateKey(
  identityKey: IdentityKeyPair,
  password: string,
): Promise<PasswordEncryptedBlob> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const nonceBytes = crypto.getRandomValues(new Uint8Array(12));
  const iterations = 150000;

  const key = await deriveKeyFromPassword(password, saltBytes, iterations);
  
  // Encrypt the private key
  const ciphertextBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonceBytes },
    key,
    identityKey.privateKey
  );

  return {
    algo: "pbkdf2-aes-256-gcm",
    salt: bytesToBase64(saltBytes),
    nonce: bytesToBase64(nonceBytes),
    params: { iterations, hash: "SHA-256" },
    ciphertext: bytesToBase64(new Uint8Array(ciphertextBuffer)),
  };
}

/**
 * Decrypts the identity private key from a password-encrypted blob.
 * 
 * @throws Error if password is incorrect or blob is corrupted
 */
export async function decryptIdentityPrivateKey(
  encrypted: PasswordEncryptedBlob,
  password: string,
): Promise<IdentityKeyPair> {
  const saltBytes = base64ToBytes(encrypted.salt);
  const nonceBytes = encrypted.nonce 
    ? base64ToBytes(encrypted.nonce) 
    : new Uint8Array(12);
  const iterations = typeof encrypted.params?.iterations === "number"
    ? encrypted.params.iterations
    : 150000;

  const key = await deriveKeyFromPassword(password, saltBytes, iterations);
  const ciphertextBytes = base64ToBytes(encrypted.ciphertext);

  try {
    const plaintextBuffer = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: nonceBytes },
      key,
      ciphertextBytes
    );

    const privateKey = new Uint8Array(plaintextBuffer);
    const publicKey = await ed25519.getPublicKeyAsync(privateKey);

    return {
      publicKey,
      privateKey,
    };
  } catch (err) {
    // Web Crypto throws DOMException on wrong password
    throw new Error("Failed to decrypt identity key: incorrect password");
  }
}
