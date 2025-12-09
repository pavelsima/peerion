import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUiStore = defineStore('ui', () => {
  const selectedServerId = ref<string | null>(null);
  const selectedChannelId = ref<string | null>(null);
  const showRightSidebar = ref(true);

  // Actions
  function selectServer(serverId: string) {
    selectedServerId.value = serverId;
    // Reset channel when switching servers?
    selectedChannelId.value = null;
  }

  function selectChannel(channelId: string) {
    selectedChannelId.value = channelId;
  }

  function toggleRightSidebar() {
    showRightSidebar.value = !showRightSidebar.value;
  }

  return {
    selectedServerId,
    selectedChannelId,
    showRightSidebar,
    selectServer,
    selectChannel,
    toggleRightSidebar
  };
});
