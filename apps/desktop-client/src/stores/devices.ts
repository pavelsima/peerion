import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { 
  type DeviceInfo, 
  listDevices, 
  revokeDevice as domainRevokeDevice 
} from '@/domain/deviceService';
import { type AccountSession } from '@/domain/accountService';
import { type DeviceId } from '@peerion/protocol';

export const useDevicesStore = defineStore('devices', () => {
  // State
  const devices = ref<DeviceInfo[]>([]);
  const isLoading = ref(false);
  const isRevoking = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const currentDevice = computed(() => 
    devices.value.find(d => d.isCurrentDevice)
  );
  
  const sortedDevices = computed(() => {
    return [...devices.value].sort((a, b) => {
      // Current device first
      if (a.isCurrentDevice) return -1;
      if (b.isCurrentDevice) return 1;
      
      // Then active devices
      if (!a.revoked && b.revoked) return -1;
      if (a.revoked && !b.revoked) return 1;
      
      // Then by last seen (recent first)
      const dateA = a.lastSeen ? new Date(a.lastSeen).getTime() : 0;
      const dateB = b.lastSeen ? new Date(b.lastSeen).getTime() : 0;
      return dateB - dateA;
    });
  });

  // Actions
  async function loadDevices(session: AccountSession) {
    isLoading.value = true;
    error.value = null;
    try {
      devices.value = await listDevices(session);
    } catch (e: any) {
      error.value = e.message || 'Failed to load devices';
      console.error('Failed to load devices:', e);
    } finally {
      isLoading.value = false;
    }
  }

  async function revokeDevice(deviceId: DeviceId, session: AccountSession) {
    isRevoking.value = true;
    error.value = null; // Clear general error
    
    try {
      await domainRevokeDevice(deviceId, session);
      
      // Update local state to reflect revocation
      const deviceIndex = devices.value.findIndex(d => d.deviceId === deviceId);
      if (deviceIndex !== -1) {
        // Create a new object to trigger reactivity if needed, 
        // though array mutation inside ref triggers it too.
        devices.value[deviceIndex] = {
          ...devices.value[deviceIndex],
          revoked: true
        };
      }
    } catch (e: any) {
      const msg = e.message || 'Failed to revoke device';
      error.value = msg;
      console.error('Failed to revoke device:', e);
      // Re-throw if the UI component wants to handle specific errors (like toast)
      throw e;
    } finally {
      isRevoking.value = false;
    }
  }

  return {
    devices,
    isLoading,
    isRevoking,
    error,
    currentDevice,
    sortedDevices,
    loadDevices,
    revokeDevice
  };
});
