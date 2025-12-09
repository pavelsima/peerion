<template>
  <div class="settings-view">
    <div class="sidebar">
      <div class="header">User Settings</div>
      <div 
        class="item" 
        :class="{ active: activeSection === 'account' }"
        @click="activeSection = 'account'"
      >
        My Account
      </div>
      <div 
        class="item" 
        :class="{ active: activeSection === 'security' }"
        @click="activeSection = 'security'"
      >
        Privacy & Security
      </div>
      <div 
        class="item" 
        :class="{ active: activeSection === 'devices' }"
        @click="activeSection = 'devices'"
      >
        Devices
      </div>
      <div 
        class="item" 
        :class="{ active: activeSection === 'peers' }"
        @click="activeSection = 'peers'"
      >
        Peers
      </div>
      <div class="separator"></div>
      <div class="item logout" @click="handleLogout">Log Out</div>
    </div>
    
    <div class="content">
      <!-- Account Section -->
      <div v-if="activeSection === 'account'" class="section">
        <h2>My Account</h2>
        <div class="card">
          <div class="user-info">
            <div class="avatar"></div>
            <div class="details">
              <span class="username">PeerionUser</span>
              <span class="user-id">#1234</span>
            </div>
          </div>
          <button>Edit User Profile</button>
        </div>
      </div>

      <!-- Devices Section -->
      <div v-else-if="activeSection === 'devices'" class="section">
        <DevicesSection />
      </div>

      <!-- Placeholders for other sections -->
      <div v-else class="section">
        <h2>{{ formatSectionTitle(activeSection) }}</h2>
        <p style="color: #b9bbbe;">This section is coming soon.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSessionStore } from '@/stores/session';
import DevicesSection from '@/components/settings/DevicesSection.vue';

const router = useRouter();
const sessionStore = useSessionStore();
const activeSection = ref('account');

function formatSectionTitle(section: string) {
  return section.charAt(0).toUpperCase() + section.slice(1);
}

function handleLogout() {
  sessionStore.logout();
  router.push('/auth');
}
</script>

<style scoped>
.settings-view {
  display: flex;
  height: 100%;
  background-color: #36393f;
}

.sidebar {
  width: 218px;
  background-color: #2f3136;
  display: flex;
  flex-direction: column;
  padding: 60px 6px 60px 20px;
}

.header {
  padding: 6px 10px;
  margin-bottom: 8px;
  color: #8e9297;
  font-weight: 700;
  font-size: 12px;
  text-transform: uppercase;
}

.item {
  padding: 6px 10px;
  margin-bottom: 2px;
  border-radius: 4px;
  color: #b9bbbe;
  cursor: pointer;
  font-size: 16px;
  line-height: 20px;
}

.item:hover {
  background-color: #393c43;
  color: #dcddde;
}

.item.active {
  background-color: #393c43;
  color: #fff;
}

.item.logout {
  color: #f04747;
}

.item.logout:hover {
  background-color: #f047471a;
}

.separator {
  margin: 8px 10px;
  height: 1px;
  background-color: #4f545c4d;
}

.content {
  flex: 1;
  padding: 60px 40px;
  overflow-y: auto;
}

h2 {
  color: #fff;
  margin-bottom: 20px;
  font-size: 20px;
}

.card {
  background-color: #202225;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #faa61a;
  margin-right: 16px;
}

.details {
  display: flex;
  flex-direction: column;
}

.username {
  color: #fff;
  font-size: 20px;
  font-weight: 600;
}

.user-id {
  color: #b9bbbe;
}

button {
  background-color: #5865f2;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 3px;
  cursor: pointer;
  font-weight: 500;
}

button:hover {
  background-color: #4752c4;
}

</style>

