import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { ServerId, InviteId } from '@peerion/protocol';
import { 
  type ServerSummary, 
  type CreateServerParams,
  type InviteInfo,
  type ServerMemberInfo,
  type CreateInviteParams,
  listServers,
  createServer as domainCreateServer,
  createInvite,
  getServerInvites,
  joinServerByInvite as domainJoinServerByInvite,
  listServerMembers
} from '@/domain/serverService';
import { type AccountSession } from '@/domain/accountService';

export const useServersStore = defineStore('servers', () => {
  // State
  const servers = ref<ServerSummary[]>([]);
  const selectedServerId = ref<ServerId | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const invitesByServerId = ref<Record<ServerId, InviteInfo[]>>({});
  const membersByServerId = ref<Record<ServerId, ServerMemberInfo[]>>({});
  
  const isLoadingInvites = ref(false);
  const isLoadingMembers = ref(false);
  const invitesError = ref<string | null>(null);
  const membersError = ref<string | null>(null);

  // Getters
  const selectedServer = computed(() => 
    servers.value.find(s => s.serverId === selectedServerId.value) || null
  );

  const currentServerInvites = computed(() => {
    if (!selectedServerId.value) return [];
    return invitesByServerId.value[selectedServerId.value] || [];
  });

  const currentServerMembers = computed(() => {
    if (!selectedServerId.value) return [];
    return membersByServerId.value[selectedServerId.value] || [];
  });

  // Actions
  async function loadServers(session: AccountSession) {
    if (!session) return;
    
    isLoading.value = true;
    error.value = null;
    
    try {
      servers.value = await listServers(session);
      
      // Auto-select first server if none selected and we have servers
      if (!selectedServerId.value && servers.value.length > 0) {
        selectedServerId.value = servers.value[0].serverId;
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to load servers';
      console.error('[ServersStore] Load failed:', e);
    } finally {
      isLoading.value = false;
    }
  }

  async function createServer(params: CreateServerParams, session: AccountSession) {
    if (!session) throw new Error('Not authenticated');

    isLoading.value = true;
    error.value = null;

    try {
      const newServer = await domainCreateServer(params, session);
      servers.value.push(newServer);
      selectedServerId.value = newServer.serverId;
      return newServer;
    } catch (e: any) {
      error.value = e.message || 'Failed to create server';
      console.error('[ServersStore] Create failed:', e);
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  function selectServer(serverId: ServerId) {
    selectedServerId.value = serverId;
  }

  // --- Invites Actions ---

  async function loadInvites(serverId: ServerId, session: AccountSession) {
    isLoadingInvites.value = true;
    invitesError.value = null;

    try {
      const invites = await getServerInvites(serverId, session);
      invitesByServerId.value[serverId] = invites;
    } catch (e: any) {
      invitesError.value = e.message || 'Failed to load invites';
      console.error('[ServersStore] Load invites failed:', e);
    } finally {
      isLoadingInvites.value = false;
    }
  }

  async function createInviteForServer(
    serverId: ServerId, 
    params: CreateInviteParams, 
    session: AccountSession
  ) {
    isLoadingInvites.value = true;
    invitesError.value = null;

    try {
      const newInvite = await createInvite(params, session);
      if (!invitesByServerId.value[serverId]) {
        invitesByServerId.value[serverId] = [];
      }
      invitesByServerId.value[serverId].push(newInvite);
      return newInvite;
    } catch (e: any) {
      invitesError.value = e.message || 'Failed to create invite';
      console.error('[ServersStore] Create invite failed:', e);
      throw e;
    } finally {
      isLoadingInvites.value = false;
    }
  }

  async function joinServerByInvite(inviteId: InviteId, session: AccountSession) {
    isLoading.value = true; // Global loading? or specific?
    error.value = null;

    try {
      const server = await domainJoinServerByInvite(inviteId, session);
      
      // Check if already in list
      const existing = servers.value.find(s => s.serverId === server.serverId);
      if (!existing) {
        servers.value.push(server);
      }
      
      selectedServerId.value = server.serverId;
      return server;
    } catch (e: any) {
      error.value = e.message || 'Failed to join server';
      console.error('[ServersStore] Join server failed:', e);
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  // --- Members Actions ---

  async function loadServerMembers(serverId: ServerId, session: AccountSession) {
    isLoadingMembers.value = true;
    membersError.value = null;

    try {
      const members = await listServerMembers(serverId, session);
      membersByServerId.value[serverId] = members;
    } catch (e: any) {
      membersError.value = e.message || 'Failed to load members';
      console.error('[ServersStore] Load members failed:', e);
    } finally {
      isLoadingMembers.value = false;
    }
  }

  return {
    // State
    servers,
    selectedServerId,
    isLoading,
    error,
    invitesByServerId,
    membersByServerId,
    isLoadingInvites,
    isLoadingMembers,
    invitesError,
    membersError,
    
    // Getters
    selectedServer,
    currentServerInvites,
    currentServerMembers,
    
    // Actions
    loadServers,
    createServer,
    selectServer,
    loadInvites,
    createInviteForServer,
    joinServerByInvite,
    loadServerMembers
  };
});
