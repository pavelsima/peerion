<script setup lang="ts">
import { ref } from 'vue';
import { useUiStore } from '../stores/ui'; // usage stub
import { useServersStore } from '../stores/servers';
import ServerMembersPanel from '../components/server/ServerMembersPanel.vue';
import ServerInvitesPanel from '../components/server/ServerInvitesPanel.vue';

const uiStore = useUiStore();
const serversStore = useServersStore();
const rightSidebarTab = ref<'members' | 'invites'>('members');
</script>

<template>
  <div class="chat-view">
    <!-- No Server Selected State -->
    <div v-if="!serversStore.selectedServer" class="empty-state">
      <div class="empty-content">
        <h2>No Server Selected</h2>
        <p>Choose a server from the sidebar or create a new one to get started.</p>
      </div>
    </div>

    <template v-else>
      <!-- Channel List (Left of chat view, usually inside the server context) -->
      <div class="channel-sidebar">
        <div class="header">
          <h3>{{ serversStore.selectedServer.name }}</h3>
        </div>
        <div class="channels">
          <div class="category">TEXT CHANNELS</div>
          <div class="channel active"># general</div>
          <div class="channel"># announcements</div>
          <div class="channel"># random</div>
        </div>
        
        <!-- User Info / Role Display -->
        <div class="user-panel">
          <div class="user-info">
            <div class="username">My Role</div>
            <div class="status">{{ serversStore.selectedServer.role }}</div>
          </div>
        </div>
      </div>

      <!-- Main Chat Area -->
      <div class="chat-area">
        <div class="chat-header">
          <span class="hash">#</span>
          <span class="name">general</span>
          <span class="topic">Welcome to {{ serversStore.selectedServer.name }}!</span>
          
          <div class="header-badges">
            <span class="badge" v-if="serversStore.selectedServer.type === 'private'">Private</span>
          </div>
        </div>
        
        <div class="messages">
          <div class="welcome-message">
            <h1>Welcome to #general!</h1>
            <p>This is the start of the #general channel in {{ serversStore.selectedServer.name }}.</p>
          </div>
          <!-- Messages would go here -->
        </div>

        <div class="chat-input">
          <div class="input-wrapper">
            <input type="text" placeholder="Message #general" />
          </div>
        </div>
      </div>
      
      <!-- Right Sidebar (Members / Invites) -->
      <div class="members-sidebar" v-if="uiStore.showRightSidebar">
        <template v-if="serversStore.selectedServer">
          <div class="sidebar-tabs">
            <button 
              class="tab-btn" 
              :class="{ active: rightSidebarTab === 'members' }" 
              @click="rightSidebarTab = 'members'"
            >
              Members
            </button>
            <button 
              class="tab-btn" 
              :class="{ active: rightSidebarTab === 'invites' }" 
              @click="rightSidebarTab = 'invites'"
            >
              Invites
            </button>
          </div>
          
          <div class="sidebar-content">
            <ServerMembersPanel 
              v-if="rightSidebarTab === 'members'"
              :server-id="serversStore.selectedServer.serverId"
            />
            <ServerInvitesPanel 
              v-else-if="rightSidebarTab === 'invites'"
              :server-id="serversStore.selectedServer.serverId"
            />
          </div>
        </template>
      </div>
    </template>
  </div>
</template>

<style scoped>
.chat-view {
  display: flex;
  flex: 1;
  height: 100%;
  overflow: hidden;
}

.channel-sidebar {
  width: 240px;
  background-color: #2f3136;
  display: flex;
  flex-direction: column;
}

.header {
  height: 48px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  box-shadow: 0 1px 0 rgba(4,4,5,0.2),0 1.5px 0 rgba(6,6,7,0.05),0 2px 0 rgba(4,4,5,0.05);
  font-weight: 600;
  color: #fff;
  cursor: pointer;
}

.header:hover {
  background-color: #34373c;
}

.channels {
  padding: 16px 8px;
  flex: 1;
  overflow-y: auto;
}

.category {
  padding: 0 8px;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #8e9297;
}

.channel {
  padding: 6px 8px;
  margin-bottom: 2px;
  border-radius: 4px;
  color: #8e9297;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.channel:hover {
  background-color: #34373c;
  color: #dcddde;
}

.channel.active {
  background-color: #393c43;
  color: #fff;
}

.chat-area {
  flex: 1;
  background-color: #36393f;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.chat-header {
  height: 48px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  box-shadow: 0 1px 0 rgba(4,4,5,0.2),0 1.5px 0 rgba(6,6,7,0.05),0 2px 0 rgba(4,4,5,0.05);
  background-color: #36393f;
  color: #fff;
}

.hash {
  color: #8e9297;
  font-size: 24px;
  margin-right: 8px;
}

.name {
  font-weight: 600;
  margin-right: 16px;
}

.topic {
  color: #b9bbbe;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px;
  display: flex;
  flex-direction: column-reverse; /* For chat logs behaving correctly */
}

.welcome-message {
  padding: 16px 0;
  color: #fff;
  margin-top: auto; /* Push to bottom if empty */
}

.chat-input {
  padding: 0 16px 24px;
  margin-top: -10px; /* Overlap messages slightly */
}

.input-wrapper {
  background-color: #40444b;
  border-radius: 8px;
  padding: 11px;
}

.input-wrapper input {
  width: 100%;
  background: transparent;
  border: none;
  color: #dcddde;
  font-size: 16px;
  outline: none;
}

.members-sidebar {
  width: 350px;
  background-color: #2f3136;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.member {
  display: flex;
  align-items: center;
  padding: 8px;
  border-radius: 4px;
  cursor: pointer;
  color: #8e9297;
}

.member:hover {
  background-color: #36393f;
  color: #dcddde;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #faa61a;
  margin-right: 12px;
}

/* New Styles */
.empty-state {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  background-color: #36393f;
  color: #dcddde;
  text-align: center;
}

.empty-content h2 {
  color: #fff;
  margin-bottom: 8px;
}

.user-panel {
  background-color: #292b2f;
  padding: 8px;
  display: flex;
  align-items: center;
}

.user-info {
  margin-left: 8px;
}

.username {
  color: #fff;
  font-weight: 600;
  font-size: 14px;
}

.status {
  color: #b9bbbe;
  font-size: 12px;
}

.header-badges {
  margin-left: auto;
}

.badge {
  background-color: #ed4245;
  color: #fff;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  font-weight: 700;
}

.sidebar-tabs {
  display: flex;
  width: 100%;
  border-bottom: 2px solid #202225;
  flex-shrink: 0;
}

.tab-btn {
  flex: 1;
  background: none;
  border: none;
  color: #8e9297;
  padding: 12px 12px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.tab-btn:hover {
  color: #dcddde;
  background-color: rgba(79, 84, 92, 0.16);
}

.tab-btn.active {
  color: #fff;
  border-bottom-color: #5865f2;
}

.sidebar-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
