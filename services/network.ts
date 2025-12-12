import { NetworkEvent } from '../types';

const CHANNEL_NAME = 'kahoot_clone_channel';

class NetworkService {
  private channel: BroadcastChannel;
  private listeners: ((event: NetworkEvent) => void)[] = [];

  constructor() {
    this.channel = new BroadcastChannel(CHANNEL_NAME);
    this.channel.onmessage = (msg) => {
      const event = msg.data as NetworkEvent;
      this.notify(event);
    };
  }

  public send(event: NetworkEvent) {
    this.channel.postMessage(event);
    // Also notify local listeners (so the sender updates too if needed, though usually we handle sender logic separately)
    // Actually, for a clean architecture, we might NOT want to notify local, but for this simulation, 
    // it's better to treat the BroadcastChannel as the "network wire". 
    // However, BroadcastChannel does NOT fire onmessage for the sender.
  }

  public subscribe(callback: (event: NetworkEvent) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notify(event: NetworkEvent) {
    this.listeners.forEach(l => l(event));
  }
}

export const network = new NetworkService();