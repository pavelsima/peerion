/**
 * Device Service
 * 
 * Responsibilities:
 * - Manages device records and keys.
 * - Handles device registration (pairing/setup) and revocation.
 * - Wraps @peerion/protocol and @peerion/crypto.
 */

import { type DeviceId } from '@peerion/protocol';
import { type AccountSession } from './accountService';

// --- Types ---

export interface DeviceInfo {
  deviceId: DeviceId;
  name: string;
  platform: string;
  createdAt: string; // ISO date string
  lastSeen?: string;
  revoked: boolean;
  isCurrentDevice?: boolean;
}

export interface DeviceRegistrationParams {
  name: string;
  platform: string;
  // TODO: Pairing info / trust establishment params
}

// --- Functions ---

/**
 * Registers the current device with the user's identity.
 * 
 * TODO: implementation should:
 * 1. Generate DeviceKeyPair via crypto.
 * 2. Build DeviceRecord.
 * 3. Sign device cert with Identity Key (from session) or Root Key (if available).
 * 4. Publish to GUN.
 */
export async function registerCurrentDevice(
  params: DeviceRegistrationParams, 
  session: AccountSession
): Promise<DeviceInfo> {
  console.log('[DeviceService] Registering device:', params.name);
  void session; // silence unused

  // Simulation
  const mockDeviceId = `device:ed25519:mock-${Date.now()}` as DeviceId;

  return {
    deviceId: mockDeviceId,
    name: params.name,
    platform: params.platform,
    createdAt: new Date().toISOString(),
    revoked: false,
    isCurrentDevice: true
  };
}

/**
 * Lists all devices associated with the user.
 */
export async function listDevices(session: AccountSession): Promise<DeviceInfo[]> {
  console.log('[DeviceService] Listing devices for user:', session.userId);

  // Simulation: Return a mock list including current, active past, and revoked devices
  return [
    {
      deviceId: 'device:ed25519:mock-current' as DeviceId,
      name: 'MacBook Pro (This Device)',
      platform: 'macOS',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
      lastSeen: new Date().toISOString(),
      revoked: false,
      isCurrentDevice: true
    },
    {
      deviceId: 'device:ed25519:mock-iphone' as DeviceId,
      name: 'iPhone 15',
      platform: 'iOS',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(), // 30 days ago
      lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
      revoked: false
    },
    {
      deviceId: 'device:ed25519:mock-old-laptop' as DeviceId,
      name: 'Old Laptop',
      platform: 'Windows',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365).toISOString(), // 1 year ago
      lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 24 * 100).toISOString(), // 100 days ago
      revoked: true
    }
  ];
}

/**
 * Revoke a device for the current user.
 *
 * IMPORTANT:
 * - In the real implementation, this MUST be a root operation.
 * - It should require reconstructing K_root from recovery seed/backup.
 * - The revocation should be represented as a signed DeviceRevocationRecord in GUN.
 * - Other clients should respect this record and stop trusting the revoked device.
 *
 * For now, this is a stub implementation to allow UI wiring.
 */
export async function revokeDevice(
  deviceId: DeviceId, 
  session: AccountSession
): Promise<void> {
  console.warn('[DeviceService] revokeDevice called - STUB IMPLEMENTATION');
  console.log(`[DeviceService] Revoking device: ${deviceId} for user: ${session.userId}`);
  
  // Simulation: Wait a bit to simulate network request
  await new Promise(resolve => setTimeout(resolve, 800));

  // In a real implementation this might throw if root key is missing or op fails.
  // For now, we just succeed to let the UI update.
}
