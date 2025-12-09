/**
 * @peerion/crypto
 *
 * Cryptographic utilities for Peerion.
 * Handles key generation, encryption/decryption, signatures, and recovery seeds.
 *
 * IMPLEMENTATION STATUS:
 * ✅ Ed25519 keypair generation (identity & device keys)
 * ✅ PBKDF2 + AES-GCM password-based encryption
 * ✅ Ed25519 digital signatures
 * ✅ Root key derivation from recovery seeds
 *
 * SECURITY NOTES:
 * - Uses @noble/ed25519 for signing (well-audited library)
 * - Uses Web Crypto API for PBKDF2 and AES-GCM
 * - PBKDF2 iterations: 150,000 (acceptable but not optimal)
 * - TODO: Consider Argon2id for better GPU resistance
 * - TODO: Implement BIP39 mnemonics for recovery seeds
 * - TODO: Use canonical JSON serialization for signatures
 *
 * ⚠️ WARNING: This implementation requires security audit before production use.
 */

export * from "./types.js";
export * from "./keys.js";
export * from "./encryption.js";
export * from "./signatures.js";
export * from "./helpers.js";
