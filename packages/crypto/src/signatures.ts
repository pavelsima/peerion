import type { IdentityKeyPair, Signature } from "./types.js";
import * as ed25519 from "@noble/ed25519";
import { bytesToBase64, base64ToBytes, utf8Encode } from "./helpers.js";

/**
 * Generic signed record wrapper.
 * Note: We use signerPublicKey instead of signerUserId at the crypto layer
 * to keep this package independent of protocol-level user ID derivation.
 */
export interface SignedRecord<TPayload> {
  payload: TPayload;
  signature: Signature;
  signerPublicKey: string; // base64 encoded public key
}

/**
 * Signs an arbitrary payload object on behalf of a user identity.
 * 
 * TODO: Replace JSON.stringify with canonical/deterministic serialization.
 * TODO: Consider signing hash of payload instead of raw payload for large objects.
 */
export async function signRecord<TPayload>(
  payload: TPayload,
  identityKey: IdentityKeyPair,
): Promise<SignedRecord<TPayload>> {
  // Serialize payload (non-deterministic for now, but consistent)
  const payloadJson = JSON.stringify(payload);
  const payloadBytes = utf8Encode(payloadJson);
  
  // Sign with Ed25519
  const signatureBytes = await ed25519.signAsync(payloadBytes, identityKey.privateKey);

  return {
    payload,
    signature: {
      algo: "ed25519",
      value: bytesToBase64(signatureBytes),
    },
    signerPublicKey: bytesToBase64(identityKey.publicKey),
  };
}

/**
 * Verifies a signed record given the signer's public key.
 * Returns true if signature is valid and payload not tampered.
 * 
 * TODO: Replace JSON.stringify with same canonical serialization as signing.
 */
export async function verifySignedRecord<TPayload>(
  record: SignedRecord<TPayload>,
): Promise<boolean> {
  try {
    // Serialize payload same way as signing
    const payloadJson = JSON.stringify(record.payload);
    const payloadBytes = utf8Encode(payloadJson);
    
    const signatureBytes = base64ToBytes(record.signature.value);
    const publicKeyBytes = base64ToBytes(record.signerPublicKey);

    // Verify with Ed25519
    return await ed25519.verifyAsync(signatureBytes, payloadBytes, publicKeyBytes);
  } catch (err) {
    // Invalid signature format or verification error
    return false;
  }
}
