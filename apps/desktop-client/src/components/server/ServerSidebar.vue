<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useServersStore } from '../../stores/servers';
import { useSessionStore } from '../../stores/session';
import CreateServerModal from './CreateServerModal.vue';
import JoinServerModal from './JoinServerModal.vue';

const serversStore = useServersStore();
const sessionStore = useSessionStore();
const showCreateModal = ref(false);
const showJoinModal = ref(false);

onMounted(async () => {
  if (sessionStore.isAuthenticated && sessionStore.session) {
    await serversStore.loadServers(sessionStore.session);
  }
});

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}
</script>

<template>
  <nav class="server-sidebar">
    <!-- Home / DM Button (Placeholder for now) -->
    <div 
      class="server-item home-item" 
      :class="{ active: !serversStore.selectedServerId }"
      @click="serversStore.selectServer(null as any)"
      title="Direct Messages"
    >
      <div class="pill"></div>
      <div class="server-icon">
        <span class="initials">Peer</span>
      </div>
    </div>

    <div class="separator"></div>

    <!-- Server List -->
    <div 
      v-for="server in serversStore.servers" 
      :key="server.serverId"
      class="server-item"
      :class="{ active: serversStore.selectedServerId === server.serverId }"
      @click="serversStore.selectServer(server.serverId)"
      :title="server.name"
    >
      <div class="pill"></div>
      <div class="server-icon">
        <span class="initials">{{ getInitials(server.name) }}</span>
      </div>
    </div>

    <!-- Add Server Button -->
    <div 
      class="server-item create-item"
      @click="showCreateModal = true"
      title="Create a Server"
    >
      <div class="server-icon add-icon">
        <span>+</span>
      </div>
    </div>

    <!-- Join Server Button -->
    <div 
      class="server-item join-item"
      @click="showJoinModal = true"
      title="Join a Server"
    >
      <div class="server-icon join-icon">
        <span>☌</span>
      </div>
    </div>

    <CreateServerModal 
      :open="showCreateModal" 
      @close="showCreateModal = false"
    />

    <JoinServerModal
      :open="showJoinModal"
      @close="showJoinModal = false"
    />
  </nav>
</template>

<style scoped>
.server-sidebar {
  width: 72px;
  background-color: #202225;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 12px;
  overflow-y: auto;
  flex-shrink: 0;
}

.separator {
  width: 32px;
  height: 2px;
  background-color: #36393f;
  margin: 8px 0;
  border-radius: 1px;
}

.server-item {
  position: relative;
  margin-bottom: 8px;
  cursor: pointer;
  width: 100%;
  display: flex;
  justify-content: center;
}

.server-item:hover .server-icon {
  background-color: #5865f2;
  border-radius: 16px;
  color: #fff;
}

.server-item.active .server-icon {
  background-color: #5865f2;
  border-radius: 16px;
  color: #fff;
}

.server-icon {
  width: 48px;
  height: 48px;
  background-color: #36393f;
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease-out;
  color: #dcddde;
  overflow: hidden;
}

.initials {
  font-weight: 500;
  font-size: 14px;
}

/* Hover Pill Indicator */
.pill {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 8px; /* default hidden/small */
  background-color: #fff;
  border-radius: 0 4px 4px 0;
  opacity: 0;
  transition: all 0.2s ease-out;
}

.server-item:hover .pill {
  opacity: 1;
  height: 20px;
}

.server-item.active .pill {
  opacity: 1;
  height: 40px;
}

.home-item .server-icon {
  background-color: #36393f;
}
.home-item.active .server-icon {
    background-color: #5865f2;
}

.create-item .add-icon {
  color: #23a559;
  background-color: #36393f;
  font-size: 24px;
  font-weight: 300;
}

.create-item:hover .add-icon {
  background-color: #23a559;
  color: #fff;
}
</style>
