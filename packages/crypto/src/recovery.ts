/**
 * Recovery seed generation and handling for Peerion.
 *
 * Recovery seeds are BIP39-style mnemonics (12-24 words) that allow
 * users to recover full account control even after losing all devices.
 */

// ============================================================================
// Recovery Seed Generation
// ============================================================================

/**
 * Generate a new recovery seed (mnemonic).
 *
 * @param wordCount - Number of words (12, 15, 18, 21, or 24)
 * @returns BIP39 mnemonic
 *
 * TODO: Implement using BIP39 library
 */
export function generateRecoverySeed(
  wordCount: 12 | 15 | 18 | 21 | 24 = 24
): string {
  // TODO: Implementation
  // 1. Generate random entropy (128-256 bits depending on word count)
  // 2. Encode as BIP39 mnemonic
  // 3. Return space-separated words

  throw new Error("generateRecoverySeed not yet implemented");
}

// ============================================================================
// Validation
// ============================================================================

/**
 * Validate a recovery seed (mnemonic).
 * Checks format and checksum.
 *
 * @param seed - Recovery seed to validate
 * @returns true if valid
 *
 * TODO: Implement BIP39 validation
 */
export function validateRecoverySeed(seed: string): boolean {
  // TODO: Implementation
  // 1. Split into words
  // 2. Check word count is valid (12, 15, 18, 21, or 24)
  // 3. Check all words are in BIP39 wordlist
  // 4. Verify checksum

  throw new Error("validateRecoverySeed not yet implemented");
}

/**
 * Get word count from recovery seed.
 *
 * @param seed - Recovery seed
 * @returns Number of words
 */
export function getWordCount(seed: string): number {
  return seed.trim().split(/\s+/).length;
}

// ============================================================================
// Entropy Conversion
// ============================================================================

/**
 * Convert recovery seed to entropy bytes.
 *
 * @param seed - Recovery seed
 * @returns Entropy bytes
 *
 * TODO: Implement BIP39 decoding
 */
export function seedToEntropy(seed: string): Uint8Array {
  // TODO: Implementation
  // Decode BIP39 mnemonic to entropy

  throw new Error("seedToEntropy not yet implemented");
}

/**
 * Convert entropy bytes to recovery seed.
 *
 * @param entropy - Entropy bytes (16-32 bytes)
 * @returns Recovery seed
 *
 * TODO: Implement BIP39 encoding
 */
export function entropyToSeed(entropy: Uint8Array): string {
  // TODO: Implementation
  // Encode entropy as BIP39 mnemonic

  throw new Error("entropyToSeed not yet implemented");
}

// ============================================================================
// Backup & Recovery
// ============================================================================

export interface BackupFile {
  version: number;
  userId: string;
  encryptedSeed: string; // Optional: seed encrypted with password
  metadata: {
    createdAt: number;
    deviceName: string;
  };
}

/**
 * Create an encrypted backup file from recovery seed.
 * This allows users to store backup digitally with password protection.
 *
 * @param seed - Recovery seed
 * @param password - Encryption password
 * @param userId - User ID
 * @param deviceName - Current device name
 * @returns Backup file (JSON)
 *
 * TODO: Implement backup encryption
 */
export async function createBackupFile(
  seed: string,
  password: string,
  userId: string,
  deviceName: string
): Promise<string> {
  // TODO: Implementation
  // 1. Encrypt seed with password (strong KDF)
  // 2. Create backup file structure
  // 3. Return as JSON string

  throw new Error("createBackupFile not yet implemented");
}

/**
 * Restore recovery seed from encrypted backup file.
 *
 * @param backupJson - Backup file JSON
 * @param password - Decryption password
 * @returns Recovery seed
 * @throws If password is incorrect
 *
 * TODO: Implement backup decryption
 */
export async function restoreFromBackupFile(
  backupJson: string,
  password: string
): Promise<string> {
  // TODO: Implementation
  // 1. Parse JSON
  // 2. Decrypt seed with password
  // 3. Validate seed
  // 4. Return seed

  throw new Error("restoreFromBackupFile not yet implemented");
}

// ============================================================================
// Display Helpers
// ============================================================================

/**
 * Format recovery seed for display.
 * Groups words for easier reading and writing.
 *
 * @param seed - Recovery seed
 * @param groupSize - Words per group (default: 4)
 * @returns Formatted seed
 *
 * Example: "word1 word2 word3 word4\nword5 word6 word7 word8\n..."
 */
export function formatSeedForDisplay(
  seed: string,
  groupSize: number = 4
): string {
  const words = seed.trim().split(/\s+/);
  const groups: string[] = [];

  for (let i = 0; i < words.length; i += groupSize) {
    groups.push(words.slice(i, i + groupSize).join(" "));
  }

  return groups.join("\n");
}

/**
 * Format recovery seed with numbering for writing down.
 *
 * @param seed - Recovery seed
 * @returns Numbered seed
 *
 * Example: "1. word1\n2. word2\n..."
 */
export function formatSeedWithNumbers(seed: string): string {
  const words = seed.trim().split(/\s+/);
  return words.map((word, i) => `${i + 1}. ${word}`).join("\n");
}

// ============================================================================
// Security Warnings
// ============================================================================

/**
 * Get security warnings for recovery seed handling.
 * These should be shown to users when creating/viewing seeds.
 *
 * @returns Array of warning messages
 */
export function getSecurityWarnings(): string[] {
  return [
    "⚠️ Write down your recovery seed on paper and store it safely.",
    "⚠️ Never store your seed digitally (no photos, no cloud storage).",
    "⚠️ Never share your seed with anyone (Peerion will never ask for it).",
    "⚠️ If you lose your seed, you cannot recover your account.",
    "⚠️ If someone gets your seed, they have full control of your account.",
  ];
}

// ============================================================================
// Notes for Implementation
// ============================================================================

/**
 * BIP39 implementation:
 * - Use a well-tested library (e.g., bip39, @scure/bip39)
 * - Standard wordlists (English for MVP, other languages later)
 * - Proper entropy generation (crypto.getRandomValues)
 *
 * Backup file encryption:
 * - Use strong KDF (Argon2id or PBKDF2)
 * - Store KDF params in backup file
 * - Include version for future compatibility
 *
 * User education:
 * - Clearly explain that recovery seed is ultimate backup
 * - Warn about consequences of loss or theft
 * - Provide guidance on secure storage (safe, split storage, etc.)
 * - Consider recommending metal backup plates for durability
 */
