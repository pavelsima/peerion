<script setup lang="ts">
import { RouterView, useRouter } from 'vue-router';
import { Settings, Plus, Compass } from 'lucide-vue-next'; // Example icons

const router = useRouter();

function openSettings() {
  router.push('/app/settings');
}

function openChat() {
  router.push('/app/chat');
}
</script>

<template>
  <div class="app-layout">
    <!-- Server Navigation (Far Left) -->
    <nav class="server-nav">
      <div class="server-icon home" @click="openChat">
        <Compass :size="28" />
      </div>
      
      <div class="separator"></div>

      <!-- Server Placeholders -->
      <div class="server-icon">
        <span>P1</span>
      </div>
      <div class="server-icon">
        <span>P2</span>
      </div>

      <div class="server-icon action">
        <Plus :size="24" :color="'#3ba55c'" />
      </div>
    </nav>
    
    <!-- Secondary Sidebar & Content Area -->
    <div class="main-wrapper">
       <RouterView />
    </div>
    
    <!-- User Panel (Absolute positioned or part of the sidebar in child views) -->
    <!-- Usually in Discord the user panel is at the bottom of the second sidebar -->
    <!-- For simplicity, we'll put a settings cog in the far left nav bottom for now, or assume it's part of the ChatView's sidebar -->
     <div class="user-controls">
        <div class="server-icon settings" @click="openSettings">
            <Settings :size="20" />
        </div>
     </div>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background-color: #202225;
}

.server-nav {
  width: 72px;
  background-color: #202225;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 0;
  overflow-y: auto;
  flex-shrink: 0;
}

.main-wrapper {
  flex: 1;
  display: flex;
  min-width: 0;
  background-color: #36393f;
  border-top-left-radius: 8px; /* Subtle reshaping like Discord */
  overflow: hidden;
}

.server-icon {
  width: 48px;
  height: 48px;
  background-color: #36393f;
  border-radius: 50%;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease-out;
  color: #dcddde;
  position: relative;
}

.server-icon:hover {
  border-radius: 16px;
  background-color: #5865f2;
  color: #fff;
}

.server-icon.home {
    background-color: #36393f;
}
.server-icon.home:hover {
    background-color: #5865f2;
}

.server-icon.action {
  background-color: #36393f;
  color: #3ba55c;
}

.server-icon.action:hover {
  background-color: #3ba55c;
  color: #fff;
}

.separator {
  width: 32px;
  height: 2px;
  background-color: #36393f;
  margin-bottom: 8px;
}

.user-controls {
    position: absolute;
    bottom: 12px;
    left: 12px;
}

.server-icon.settings {
    width: 48px;
    height: 48px;
    background-color: #2f3136;
}
.server-icon.settings:hover {
    background-color: #3ba55c; /* Or another color */
}

/* Scrollbar styling for webkit */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background-color: #2e3338;
}
::-webkit-scrollbar-thumb {
  background-color: #202225;
  border-radius: 4px;
}
</style>
