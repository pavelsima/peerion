/**
 * Account Service
 * 
 * Responsibilities:
 * - Manages user identity and session state.
 * - Handles signup (identity creation) and login (identity restoration).
 * - Wraps @peerion/protocol and @peerion/crypto for identity operations.
 * - Persists user identity to GUN with encrypted private keys.
 * 
 * SECURITY NOTES:
 * - Identity private keys are encrypted with password-derived keys (PBKDF2+AES-GCM)
 * - Passwords are never stored in plaintext
 * - User IDs are derived from identity public keys
 */

import { type UserId } from '@peerion/protocol';
import { 
  type IdentityKeyPair,
  generateIdentityKeyPair,
  encryptIdentityPrivateKey,
  decryptIdentityPrivateKey,
  bytesToBase64,
} from '@peerion/crypto';
import { writeToNode, fetchNode } from '../gun/gunClient';

// --- Types ---

export interface AccountSession {
  userId: UserId;
  identityKey: IdentityKeyPair;
  username: string; // Keep username for UI display
  // TODO: Add device info when device flow is implemented
}

export interface SignupParams {
  username: string;
  password: string;
  // TODO: Add optional email or invite code
}

export interface LoginParams {
  username: string;
  password: string;
}

export interface PasswordChangeParams {
  currentPassword: string;
  newPassword: string;
  // TODO: Add recovery key / backup needed for root operations
}

// --- Helper Functions ---

/**
 * Derives a UserId from an identity public key.
 * 
 * TODO: Define proper canonical UserId format in protocol package.
 * TODO: Consider using a hash of the public key instead of raw base64.
 */
function deriveUserIdFromIdentity(identityKey: IdentityKeyPair): UserId {
  const pubKeyBase64 = bytesToBase64(identityKey.publicKey);
  // Use type assertion to create branded type
  return `user:ed25519:${pubKeyBase64}` as unknown as UserId;
}

// --- Functions ---

/**
 * Creates a new user identity with real cryptography.
 * 
 * Process:
 * 1. Generate new Ed25519 identity keypair
 * 2. Encrypt private key with password-derived key (PBKDF2+AES-GCM)
 * 3. Derive userId from public key
 * 4. Create UserRecord with encrypted identity
 * 5. Publish to GUN storage
 * 
 * @throws Error if username is already taken
 */
export async function signup(params: SignupParams): Promise<AccountSession> {
  console.log('[AccountService] Starting signup for:', params.username);
  
  // 1. Check if username is already taken
  const existingUserId = await fetchNode<string>(`usernames/${params.username}`);
  if (existingUserId) {
    throw new Error('Username already taken');
  }
  
  // 2. Generate real identity keypair
  const identityKey = await generateIdentityKeyPair();
  console.log('[AccountService] Generated identity keypair');
  
  // 3. Encrypt private key with password
  const encryptedIdentity = await encryptIdentityPrivateKey(identityKey, params.password);
  console.log('[AccountService] Encrypted identity private key');
  
  // 4. Derive userId from public key
  const userId = deriveUserIdFromIdentity(identityKey);
  console.log('[AccountService] Derived userId:', userId);
  
  // 5. Create user record
  // IMPORTANT: GUN doesn't handle deeply nested objects well - it creates references
  // So we flatten the structure by prefixing fields
  const userRecord = {
    id: userId,
    // Profile fields
    profile_displayName: params.username,
    profile_createdAt: Date.now(),
    // Encrypted identity fields (flattened to avoid GUN references)
    encIdentity_version: 1,
    encIdentity_kdf: 'pbkdf2',
    encIdentity_salt: encryptedIdentity.salt,
    encIdentity_ciphertext: encryptedIdentity.ciphertext,
    encIdentity_nonce: encryptedIdentity.nonce || '',
    encIdentity_iterations: 150000,
    encIdentity_hash: 'SHA-256',
  };
  
  // 6. Write to GUN
  try {
    console.log('[AccountService] Writing user record to GUN:', `users/${userId}`);
    
    // Write user record
    await writeToNode(`users/${userId}`, userRecord);
    console.log('[AccountService] ✓ Wrote user record to GUN');
    
    // Write username → userId mapping for login lookup
    // GUN requires objects at root, not primitives
    await writeToNode(`usernames/${params.username}`, { userId });
    console.log('[AccountService] ✓ Wrote username mapping to GUN');
  } catch (err) {
    console.error('[AccountService] Failed to write to GUN:', err);
    console.error('[AccountService] Error details:', err instanceof Error ? err.message : String(err));
    throw new Error('Failed to create account: storage error');
  }

  return {
    userId,
    identityKey,
    username: params.username,
  };
}

/**
 * Logs in an existing user with real cryptography.
 * 
 * Process:
 * 1. Look up userId from username
 * 2. Fetch UserRecord from GUN
 * 3. Decrypt identity private key using password
 * 4. Verify userId matches decrypted public key
 * 5. Return session
 * 
 * @throws Error if user not found or password is incorrect
 */
export async function login(params: LoginParams): Promise<AccountSession> {
  console.log('[AccountService] Login attempt for:', params.username);
  
  // 1. Look up userId from username
  const usernameRecord = await fetchNode<{ userId: string }>(`usernames/${params.username}`);
  if (!usernameRecord || !usernameRecord.userId) {
    throw new Error('Invalid username or password');
  }
  const userId = usernameRecord.userId as unknown as UserId;
  
  // 2. Fetch user record
  const userRecord = await fetchNode<any>(`users/${userId}`);
  if (!userRecord) {
    throw new Error('Invalid username or password');
  }
  
  console.log('[AccountService] Fetched user record from GUN');
  
  // 3. Extract encrypted identity from flattened structure
  // Check if we have the flattened fields (new format)
  if (!userRecord.encIdentity_salt || !userRecord.encIdentity_ciphertext || !userRecord.encIdentity_nonce) {
    console.error('[AccountService] Missing required encryption fields:', {
      hasSalt: !!userRecord.encIdentity_salt,
      hasCiphertext: !!userRecord.encIdentity_ciphertext,
      hasNonce: !!userRecord.encIdentity_nonce,
    });
    throw new Error('Invalid username or password');
  }
  
  const encryptedBlob = {
    algo: 'pbkdf2-aes-256-gcm',
    salt: userRecord.encIdentity_salt,
    nonce: userRecord.encIdentity_nonce,
    ciphertext: userRecord.encIdentity_ciphertext,
    params: {
      iterations: userRecord.encIdentity_iterations || 150000,
      hash: userRecord.encIdentity_hash || 'SHA-256',
    },
  };
  
  console.log('[AccountService] Prepared encrypted blob for decryption');
  console.log('[AccountService] Salt length:', encryptedBlob.salt.length);
  console.log('[AccountService] Nonce length:', encryptedBlob.nonce.length);
  console.log('[AccountService] Ciphertext length:', encryptedBlob.ciphertext.length);
  
  // 4. Decrypt identity private key
  let identityKey: IdentityKeyPair;
  try {
    identityKey = await decryptIdentityPrivateKey(encryptedBlob, params.password);
    console.log('[AccountService] Successfully decrypted identity key');
  } catch (err) {
    console.error('[AccountService] Decryption failed:', err);
    throw new Error('Invalid username or password');
  }
  
  // 5. Verify userId matches (security check)
  const derivedUserId = deriveUserIdFromIdentity(identityKey);
  if (derivedUserId !== userId) {
    console.error('[AccountService] UserId mismatch! Possible data corruption.');
    throw new Error('Account data corrupted');
  }

  return {
    userId,
    identityKey,
    username: params.username,
  };
}

/**
 * Changes the current user's password.
 * This is a Root Operation and requires re-encryption of the identity.
 * 
 * TODO: Implement using root key verification and re-encryption.
 */
export async function changePassword(params: PasswordChangeParams): Promise<void> {
  console.warn('[AccountService] changePassword called - NOT IMPLEMENTED');
  void params; // silence unused
  // This requires Root keys which we don't have in this simple session model yet.
  throw new Error("changePassword not implemented yet: requires root operations & persistence");
}
