/**
 * This is a lightweight GUN integration layer for the Peerion desktop client.
 * It provides basic connect/read/write/subscribe helpers.
 * It is intentionally thin and may be refactored into a richer graph adapter later.
 */
import Gun from 'gun';

export interface GunClientConfig {
  peers: string[]; // list of peer URLs
}

let gunInstance: any | null = null; // Using any for now as Gun types can be finicky or incomplete

export function initGunClient(config: GunClientConfig) {
  if (gunInstance) {
    console.warn('[Peerion] GUN client already initialized, returning existing instance.');
    return gunInstance;
  }

  console.log('[Peerion] Initializing GUN client with peers:', config.peers);
  gunInstance = Gun({
    peers: config.peers,
    localStorage: true, // Persist data locally
    radisk: true, // Use RAD adapter for storage
  });

  return gunInstance;
}

export function getGun() {
  if (!gunInstance) {
    throw new Error('Gun client has not been initialized. Call initGunClient() first.');
  }
  return gunInstance;
}

/**
 * Subscribe to a node and receive updates.
 * Returns an unsubscribe function.
 */
export function subscribeToNode<T>(path: string, callback: (value: T | null) => void): () => void {
  const gun = getGun();
  const node = gun.get(path);
  
  const handler = (data: any) => {
    // GUN returns the object with internal metadata (_) - we might want to strip it?
    // For now, passing raw data but handling undefined/null.
    // Ideally we should strip _ before passing to domain, but keeping it simple.
    if (data === undefined) {
      callback(null);
    } else {
       // Filter out internal metadata if desired, but for now just cast
      callback(data as T);
    }
  };

  node.on(handler);

  return () => {
    node.off();
  };
}

/**
 * Write value to a node path.
 * Returns a promise that resolves when GUN acknowledges the write (or loosely when sent).
 */
export function writeToNode<T>(path: string, value: T): Promise<void> {
  return new Promise((resolve, reject) => {
    const gun = getGun();
    
    // Add timeout to prevent hanging
    const timeout = setTimeout(() => {
      console.warn(`[GunClient] writeToNode timeout for ${path}, resolving anyway`);
      resolve(); // Resolve anyway since GUN is eventually consistent
    }, 5000);
    
    gun.get(path).put(value as any, (ack: any) => {
      clearTimeout(timeout);
      
      // GUN acknowledgment can be undefined, an error object, or success
      if (ack && ack.err) {
        console.error(`[GunClient] Write error for ${path}:`, ack.err);
        reject(new Error(ack.err));
      } else {
        // Success or no ack (GUN is eventually consistent)
        resolve();
      }
    });
  });
}

/**
 * One-time fetch of a node's value with timeout.
 */
/**
 * One-time fetch of a node's value with timeout.
 * Uses .on() with immediate off() to simulate .val() since .val() can be missing in some bundle envs.
 */
export function fetchNode<T>(path: string, timeoutMs: number = 2000): Promise<T | null> {
  return new Promise((resolve) => {
    let resolved = false;
    
    // Safety timeout
    const timer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        console.warn(`[GunClient] fetchNode timed out for ${path}`);
        resolve(null);
      }
    }, timeoutMs);

    const gun = getGun();
    
    gun.get(path).on((data: any, key: any, msg: any, ev: any) => {
      if (!resolved) {
        resolved = true;
        clearTimeout(timer);
        
        // Unsubscribe to ensure it's a one-time fetch
        if (ev && typeof ev.off === 'function') {
          ev.off();
        }
        
        resolve(data ?? null);
      }
    });
  });
}
