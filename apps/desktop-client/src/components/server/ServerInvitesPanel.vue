<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useServersStore } from '../../stores/servers';
import { useSessionStore } from '../../stores/session';
import type { ServerId } from '@peerion/protocol';

const props = defineProps<{
  serverId: ServerId
}>();

const serversStore = useServersStore();
const sessionStore = useSessionStore();

const maxUses = ref<number | ''>('');
const expiryDays = ref<number | ''>(7);
const isCreating = ref(false);

const invites = computed(() => serversStore.invitesByServerId[props.serverId] || []);

async function load() {
  if (sessionStore.session) {
    await serversStore.loadInvites(props.serverId, sessionStore.session);
  }
}

watch(() => props.serverId, () => {
  load();
});

onMounted(() => {
  load();
});

async function createInvite() {
  if (!sessionStore.session) return;
  
  isCreating.value = true;
  try {
    const expiresAt = expiryDays.value 
      ? new Date(Date.now() + Number(expiryDays.value) * 86400000).toISOString() 
      : null;
      
    await serversStore.createInviteForServer(props.serverId, {
      serverId: props.serverId,
      maxUses: maxUses.value === '' ? null : Number(maxUses.value),
      expiresAt
    }, sessionStore.session);
    
    // Reset form
    maxUses.value = '';
    expiryDays.value = 7;
  } catch (e) {
    console.error(e);
  } finally {
    isCreating.value = false;
  }
}

function copyInvite(inviteId: string) {
  // Simple copy to clipboard shim
  navigator.clipboard.writeText(inviteId);
  alert('Invite ID copied to clipboard: ' + inviteId);
}
</script>

<template>
  <div class="invites-panel">
    <div class="header">
      <h3>Invites</h3>
    </div>

    <div class="create-form">
      <div class="form-row">
        <label>
          Max Uses
          <input type="number" v-model="maxUses" placeholder="Unlimited" min="1" />
        </label>
        <label>
          Expires (Days)
          <input type="number" v-model="expiryDays" placeholder="Never" min="1" />
        </label>
      </div>
      <button 
        @click="createInvite" 
        :disabled="isCreating"
        class="create-btn"
      >
        Generate Invite
      </button>
    </div>

    <div class="invites-list">
      <div v-if="serversStore.isLoadingInvites" class="loading">Loading...</div>
      <div v-else-if="invites.length === 0" class="empty">No active invites</div>
      
      <div v-else v-for="invite in invites" :key="invite.inviteId" class="invite-item">
        <div class="invite-code">
          <code>{{ invite.inviteId }}</code>
          <button @click="copyInvite(invite.inviteId)" class="copy-btn">Copy</button>
        </div>
        <div class="invite-meta">
          <span>Uses: {{ invite.usedCount }} / {{ invite.maxUses || '∞' }}</span>
          <span>Expires: {{ invite.expiresAt ? new Date(invite.expiresAt).toLocaleDateString() : 'Never' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.invites-panel {
  padding: 16px;
  background-color: #2f3136;
  height: 100%;
  display: flex;
  flex-direction: column;
  color: #dcddde;
}

.header h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  text-transform: uppercase;
  color: #8e9297;
  font-weight: 600;
}

.create-form {
  margin-bottom: 24px;
  background: #36393f;
  padding: 12px;
  border-radius: 4px;
}

.form-row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

label {
  display: flex;
  flex-direction: column;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  color: #b9bbbe;
  gap: 4px;
  flex: 1;
}

input {
  background-color: #202225;
  border: 1px solid #202225;
  border-radius: 3px;
  padding: 8px;
  color: #dcddde;
  outline: none;
  font-size: 14px;
}

input:focus {
  border-color: #5865f2;
}

.create-btn {
  width: 100%;
  background-color: #5865f2;
  color: white;
  border: none;
  border-radius: 3px;
  padding: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.17s ease;
}

.create-btn:hover {
  background-color: #4752c4;
}

.create-btn:disabled {
  background-color: #4f545c;
  cursor: not-allowed;
}

.invites-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.invite-item {
  background-color: #36393f;
  padding: 10px;
  border-radius: 4px;
}

.invite-code {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

code {
  background: #2f3136;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: monospace;
  font-size: 12px;
}

.copy-btn {
  background: none;
  border: 1px solid #4f545c;
  color: #b9bbbe;
  border-radius: 3px;
  padding: 2px 8px;
  font-size: 12px;
  cursor: pointer;
}

.copy-btn:hover {
  background: #4f545c;
  color: white;
}

.invite-meta {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #72767d;
}

.empty, .loading {
  text-align: center;
  margin-top: 20px;
  color: #72767d;
  font-size: 14px;
}
</style>
