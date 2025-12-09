<script setup lang="ts">
import { onMounted, computed, watch } from 'vue';
import { useServersStore } from '../../stores/servers';
import { useSessionStore } from '../../stores/session';
import type { ServerId } from '@peerion/protocol';

const props = defineProps<{
  serverId: ServerId
}>();

const serversStore = useServersStore();
const sessionStore = useSessionStore();

const members = computed(() => serversStore.membersByServerId[props.serverId] || []);

async function load() {
  if (sessionStore.session) {
    await serversStore.loadServerMembers(props.serverId, sessionStore.session);
  }
}

watch(() => props.serverId, () => {
  load();
});

onMounted(() => {
  load();
});

function getRoleColor(role: string) {
  switch (role) {
    case 'owner': return '#e67e22'; // Gold/Orange
    case 'maintainer': return '#9b59b6'; // Purple
    case 'member': return '#b9bbbe'; // Grey
    default: return '#dcddde';
  }
}
</script>

<template>
  <div class="members-panel">
    <div class="header">
      <h3>Members ({{ members.length }})</h3>
    </div>

    <div class="members-list">
      <div v-if="serversStore.isLoadingMembers" class="loading">Loading...</div>
      
      <div v-else-if="members.length === 0" class="empty">No data</div>

      <div v-else v-for="member in members" :key="member.userId" class="member-item">
        <div class="avatar-circle">
          {{ member.username[0]?.toUpperCase() }}
        </div>
        <div class="member-info">
          <span class="username" :style="{ color: getRoleColor(member.role) }">
            {{ member.username }}
          </span>
          <span class="role-badge">{{ member.role }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.members-panel {
  padding: 16px;
  background-color: #2f3136;
  height: 100%;
  display: flex;
  flex-direction: column;
  color: #dcddde;
}

.header h3 {
  margin: 0 0 16px 0;
  font-size: 12px;
  text-transform: uppercase;
  color: #8e9297;
  font-weight: 600;
}

.members-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.member-item {
  display: flex;
  align-items: center;
  padding: 6px;
  border-radius: 4px;
  cursor: pointer;
}

.member-item:hover {
  background-color: #36393f;
}

.avatar-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #5865f2;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  margin-right: 10px;
}

.member-info {
  display: flex;
  flex-direction: column;
}

.username {
  font-weight: 500;
  font-size: 14px;
}

.role-badge {
  font-size: 10px;
  color: #72767d;
  text-transform: capitalize;
}

.loading, .empty {
  color: #72767d;
  font-size: 12px;
  text-align: center;
  margin-top: 20px;
}
</style>
