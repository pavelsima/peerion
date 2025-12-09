<template>
  <div class="devices-section">
    <div class="header">
      <h3>Devices</h3>
      <p class="description">
        Manage the devices associated with your account. Revoking a device will sign it out.
      </p>
    </div>

    <div v-if="loading" class="loading">
        Loading devices...
    </div>

    <div v-else-if="error" class="error-message">
      {{ error }}
      <button @click="retryLoad">Retry</button>
    </div>

    <div v-else class="devices-list">
      <div v-for="device in devices" :key="device.deviceId" class="device-item" :class="{ 'revoked': device.revoked, 'current': device.isCurrentDevice }">
        <div class="device-icon">
          <!-- Simple placeholder icon -->
          <div class="icon-placeholder">{{ getDeviceIcon(device.platform) }}</div>
        </div>
        
        <div class="device-info">
          <div class="device-name">
            {{ device.name }}
            <span v-if="device.isCurrentDevice" class="badge current">This Device</span>
            <span v-if="device.revoked" class="badge revoked">Revoked</span>
          </div>
          <div class="device-meta">
            <span>{{ device.platform }}</span>
            <span class="bullet">•</span>
            <span>Last seen: {{ formatDate(device.lastSeen) }}</span>
          </div>
        </div>

        <div class="device-actions">
            <button 
              v-if="!device.revoked && !device.isCurrentDevice" 
              @click="handleRevoke(device.deviceId)"
              :disabled="isRevoking"
              class="btn-revoke"
            >
              {{ isRevoking ? '...' : 'Revoke' }}
            </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { useDevicesStore } from '@/stores/devices';
import { useSessionStore } from '@/stores/session';
import { type DeviceId } from '@peerion/protocol';

const devicesStore = useDevicesStore();
const sessionStore = useSessionStore();

// Computed aliases for clean template
const devices = computed(() => devicesStore.sortedDevices);
const loading = computed(() => devicesStore.isLoading);
const isRevoking = computed(() => devicesStore.isRevoking);
const error = computed(() => devicesStore.error);

onMounted(() => {
  if (sessionStore.session) {
    devicesStore.loadDevices(sessionStore.session);
  }
});

function retryLoad() {
    if (sessionStore.session) {
        devicesStore.loadDevices(sessionStore.session);
    }
}

async function handleRevoke(deviceId: DeviceId) {
    if (!sessionStore.session) return;
    
    try {
        await devicesStore.revokeDevice(deviceId, sessionStore.session);
    } catch (e) {
        // Error is handled in store and exposed via 'error' state, 
        // but we might want a specific alert here if needed.
        // For now the store's error state drives the UI.
        alert("Failed to revoke device: " + (e as Error).message);
    }
}

function getDeviceIcon(platform: string): string {
    switch (platform.toLowerCase()) {
        case 'macos': return '';
        case 'ios': return '📱';
        case 'windows': return '⊞';
        case 'android': return '🤖';
        default: return '💻';
    }
}

function formatDate(dateString?: string): string {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
</script>

<style scoped>
.devices-section {
    color: #dcddde;
}

.header {
    margin-bottom: 24px;
}

h3 {
    font-size: 20px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 8px;
}

.description {
    color: #b9bbbe;
    font-size: 14px;
    line-height: 1.4;
}

.device-item {
    display: flex;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid #4f545c4d;
    background-color: #2f3136;
    border-radius: 4px;
    margin-bottom: 8px;
}

.device-item.revoked {
    opacity: 0.6;
}

.device-icon {
    margin-right: 16px;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 40px;
    height: 40px;
    background-color: #36393f;
    border-radius: 50%;
}

.icon-placeholder {
    font-size: 20px;
}

.device-info {
    flex: 1;
}

.device-name {
    color: #fff;
    font-weight: 500;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.device-meta {
    font-size: 12px;
    color: #b9bbbe;
    display: flex;
    align-items: center;
}

.bullet {
    margin: 0 6px;
    font-size: 8px;
}

.badge {
    font-size: 10px;
    padding: 2px 6px;
    border-radius: 4px;
    text-transform: uppercase;
    font-weight: 700;
}

.badge.current {
    background-color: #5865f2;
    color: white;
}

.badge.revoked {
    background-color: #ed4245;
    color: white;
}

.device-actions {
    margin-left: 16px;
}

.btn-revoke {
    background-color: transparent;
    border: 1px solid #ed4245;
    color: #ed4245;
    padding: 6px 12px;
    border-radius: 3px;
    cursor: pointer;
    font-size: 12px;
    transition: all 0.2s;
}

.btn-revoke:hover:not(:disabled) {
    background-color: #ed4245;
    color: white;
}

.btn-revoke:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.loading {
    padding: 20px;
    text-align: center;
    color: #b9bbbe;
}

.error-message {
    color: #ed4245;
    padding: 10px;
    background: rgba(237, 66, 69, 0.1);
    border-radius: 4px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
</style>
