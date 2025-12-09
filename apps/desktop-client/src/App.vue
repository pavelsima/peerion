<script setup lang="ts">
import { useSessionStore } from './stores/session';
import ServerSidebar from './components/server/ServerSidebar.vue';

const sessionStore = useSessionStore();

/**
 * Peerion Desktop Client
 * 
 * This is the UI shell for the Peerion desktop application.
 * It provides a Discord-like layout using Vue 3 + Tauri.
 * 
 * Current Implementation:
 * - Shell layout (Sidebar, Main Content)
 * - Routing (Auth, Chat, Settings)
 * - State placeholders (Pinia)
 * 
 * TODO:
 * - Integrate @peerion/protocol and @peerion/crypto
 * - Connect to GUN relay
 */
</script>

<template>
  <div class="app-shell">
    <ServerSidebar v-if="sessionStore.isAuthenticated" />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<style>
/* Global reset or ensure body matches */
html, body, #app {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

.app-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: #202225;
  color: #dcddde;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}
</style>