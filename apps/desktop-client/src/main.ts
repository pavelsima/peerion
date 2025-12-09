import { createApp } from "vue";
import { createPinia } from "pinia";
import router from "./router";
import "./assets/main.css";
import App from "./App.vue";

import { initGunClient } from "./gun/gunClient";

// Initialize GUN client
// TODO: Move configuration to a better config loader if needed
const defaultPeers = ['http://localhost:8765/gun']; // Default peer-node
const peersFromEnv = import.meta.env.VITE_PEERION_PEERS;
const peers = peersFromEnv
  ? peersFromEnv.split(',').map((s: string) => s.trim()).filter(Boolean)
  : defaultPeers;

initGunClient({ peers });

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount("#app");
