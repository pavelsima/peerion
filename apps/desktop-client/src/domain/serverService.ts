import { 
  type ServerId, 
  type ServerType, 
  type ServerRole,
  type InviteId,
  type UserId
} from '@peerion/protocol';
import { type AccountSession } from './accountService';

// --- Types ---

export interface ServerSummary {
  serverId: ServerId;
  name: string;
  type: ServerType;
  role: ServerRole;
  description?: string;
  // TODO: icon, member count, etc.
}

export interface CreateServerParams {
  name: string;
  type: ServerType;
  description?: string;
  membersCanInvite?: boolean;
}

export interface CreateInviteParams {
  serverId: ServerId;
  maxUses?: number | null;
  expiresAt?: string | null;   // ISO string
}

export interface InviteInfo {
  inviteId: InviteId;
  serverId: ServerId;
  createdBy: UserId;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  createdAt: string;
}

export interface ServerMemberInfo {
  userId: UserId;
  username: string;          // mock for now
  role: ServerRole;
  joinedAt: string;
}

// --- Functions ---

/**
 * Creates a new server.
 * 
 * TODO: implementation should:
 * 1. Create ServerRecord.
 * 2. Sign as Owner.
 * 3. Publish to GUN.
 * 4. Add self as initial member with OWNER role.
 */
export async function createServer(
  params: CreateServerParams, 
  session: AccountSession
): Promise<ServerSummary> {
  console.log('[ServerService] Creating server:', params.name);
  void session;

  // Simulation
  const mockServerId = `server:${Date.now()}` as ServerId;

  return {
    serverId: mockServerId,
    name: params.name,
    type: params.type,
    // Creator is always owner
    role: 'owner' as ServerRole, 
    description: params.description
  };
}

/**
 * Lists servers the user is a member of.
 */
export async function listServers(session: AccountSession): Promise<ServerSummary[]> {
  console.log('[ServerService] Listing servers for user:', session.userId);

  // Simulation: Return mock data
  const welcomeServer: ServerSummary = {
    serverId: 'server:welcome' as ServerId,
    name: 'Peerion Verify',
    type: 'public',
    role: 'member' as ServerRole,
    description: 'Welcome to the distributed future.'
  };

  return [welcomeServer];
}

/**
 * Creates a new invite for the server.
 * 
 * TODO: Write to GUN, sign with user key.
 */
export async function createInvite(
  params: CreateInviteParams,
  session: AccountSession
): Promise<InviteInfo> {
  console.log('[ServerService] Creating invite for:', params.serverId);
  void session;

  const mockInviteId = `invite:${Math.random().toString(36).substring(2, 9)}` as InviteId;

  return {
    inviteId: mockInviteId,
    serverId: params.serverId,
    createdBy: session.userId,
    maxUses: params.maxUses ?? null,
    usedCount: 0,
    expiresAt: params.expiresAt ?? null,
    createdAt: new Date().toISOString()
  };
}

/**
 * Gets invites for a server.
 * 
 * TODO: Load from GUN.
 */
export async function getServerInvites(
  serverId: ServerId,
  session: AccountSession
): Promise<InviteInfo[]> {
  console.log('[ServerService] Getting invites for:', serverId);
  void session;

  // Mock data
  if (serverId === 'server:welcome') {
    return [];
  }

  // Return a mock invite for other servers to test UI
  return [
    {
      inviteId: 'invite:mock-existing' as InviteId,
      serverId,
      createdBy: session.userId,
      maxUses: 10,
      usedCount: 2,
      expiresAt: null,
      createdAt: new Date().toISOString()
    }
  ];
}

/**
 * Joins a server via invite code.
 * 
 * TODO: Validate invite signature, check expiry/uses, write membership to GUN.
 */
export async function joinServerByInvite(
  inviteId: InviteId,
  session: AccountSession
): Promise<ServerSummary> {
  console.log('[ServerService] Joining server with invite:', inviteId);
  void session;

  // Mock validation
  if (!inviteId) {
    throw new Error('Invalid invite');
  }

  // Simulate server details
  return {
    serverId: `server:joined-${inviteId.split(':')[1] || 'mock'}` as ServerId,
    name: `Joined Server (${inviteId})`,
    type: 'private',
    role: 'member' as ServerRole,
    description: 'You joined this server via invite.'
  };
}

/**
 * Lists members of a server.
 * 
 * TODO: Load members from GUN.
 */
export async function listServerMembers(
  serverId: ServerId,
  session: AccountSession
): Promise<ServerMemberInfo[]> {
  console.log('[ServerService] Listing members for:', serverId);
  void session;

  return [
    {
      userId: session.userId,
      username: session.username, // Use actual username from session
      role: 'owner', // Mock that current user is owner or member
      joinedAt: new Date().toISOString()
    },
    {
      userId: 'user:mock-member' as UserId,
      username: 'Alice',
      role: 'member',
      joinedAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      userId: 'user:mock-maintainer' as UserId,
      username: 'Bob',
      role: 'maintainer',
      joinedAt: new Date(Date.now() - 172800000).toISOString()
    }
  ];
}
