<script setup lang="ts">
import { ref } from 'vue';
import { useServersStore } from '../../stores/servers';
import { useSessionStore } from '../../stores/session';
import type { InviteId } from '@peerion/protocol';

const props = defineProps<{
  open: boolean
}>();

const emit = defineEmits<{
  (e: 'close'): void
}>();

const serversStore = useServersStore();
const sessionStore = useSessionStore();

const inviteCode = ref('');
const isJoining = ref(false);
const error = ref<string | null>(null);

async function handleJoin() {
  if (!inviteCode.value.trim() || !sessionStore.session) return;
  
  isJoining.value = true;
  error.value = null;

  try {
    // Basic validation / prefix handling
    let id = inviteCode.value.trim();
    if (!id.startsWith('invite:')) {
      // In real app, we might support just the code part `invite:code`
      // For now, assume user pastes full ID or we prefix if missing
      // But mock expects correct format or it fails? 
      // Let's just pass it through.
      if (!id.includes(':')) {
         id = `invite:${id}`;
      }
    }

    await serversStore.joinServerByInvite(id as InviteId, sessionStore.session);
    
    // Close on success
    inviteCode.value = '';
    emit('close');
  } catch (e: any) {
    error.value = e.message || 'Failed to join server';
  } finally {
    isJoining.value = false;
  }
}
</script>

<template>
  <div v-if="open" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <h2>Join a Server</h2>
      <p class="subtitle">Enter an invite below to join an existing server.</p>
      
      <div class="form-group">
        <label>Invite Code / ID</label>
        <input 
          v-model="inviteCode" 
          placeholder="invite:..." 
          @keyup.enter="handleJoin"
          autofocus
        />
      </div>

      <div v-if="error" class="error-msg">{{ error }}</div>

      <div class="actions">
        <button class="btn-cancel" @click="$emit('close')">Back</button>
        <button 
          class="btn-join" 
          @click="handleJoin" 
          :disabled="isJoining || !inviteCode"
        >
          {{ isJoining ? 'Joining...' : 'Join Server' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: #36393f;
  width: 440px;
  padding: 24px;
  border-radius: 5px;
  box-shadow: 0 2px 10px 0 rgba(0,0,0,.2);
  color: #dcddde;
  text-align: center;
}

h2 {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 8px;
}

.subtitle {
  color: #b9bbbe;
  font-size: 14px;
  margin-bottom: 20px;
}

.form-group {
  text-align: left;
  margin-bottom: 20px;
}

label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  color: #b9bbbe;
  margin-bottom: 8px;
}

input {
  width: 100%;
  padding: 10px;
  background-color: #202225;
  border: 1px solid #202225;
  border-radius: 3px;
  color: #dcddde;
  font-size: 16px;
  outline: none;
}

input:focus {
  border-color: #5865f2;
}

.error-msg {
  color: #f04747;
  font-size: 12px;
  text-align: left;
  margin-bottom: 10px;
}

.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-cancel {
  background: none;
  border: none;
  color: #fff;
  cursor: pointer;
  font-size: 14px;
  padding: 10px 20px;
}

.btn-cancel:hover {
  text-decoration: underline;
}

.btn-join {
  background-color: #5865f2;
  color: white;
  border: none;
  border-radius: 3px;
  padding: 10px 24px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.17s ease;
}

.btn-join:hover {
  background-color: #4752c4;
}

.btn-join:disabled {
  background-color: #4f545c;
  cursor: not-allowed;
}
</style>
