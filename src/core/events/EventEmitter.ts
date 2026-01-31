/**
 * Generic typed event emitter.
 */

import type { EventListener, Unsubscribe } from './types.js';

/**
 * A typed event emitter that provides type-safe event handling.
 *
 * @typeParam TEventMap - Map of event names to payload types
 */
export class EventEmitter<TEventMap extends Record<string, unknown>> {
  private listeners: Map<keyof TEventMap, Set<EventListener<unknown>>> =
    new Map();

  /**
   * Adds a listener for an event.
   *
   * @param event - The event name
   * @param listener - The callback function
   * @returns Unsubscribe function to remove the listener
   */
  on<K extends keyof TEventMap>(
    event: K,
    listener: EventListener<TEventMap[K]>
  ): Unsubscribe {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }

    set.add(listener as EventListener<unknown>);

    return () => {
      set!.delete(listener as EventListener<unknown>);
    };
  }

  /**
   * Adds a one-time listener that removes itself after firing.
   *
   * @param event - The event name
   * @param listener - The callback function
   * @returns Unsubscribe function to remove the listener
   */
  once<K extends keyof TEventMap>(
    event: K,
    listener: EventListener<TEventMap[K]>
  ): Unsubscribe {
    const wrapper: EventListener<TEventMap[K]> = (payload) => {
      this.off(event, wrapper);
      listener(payload);
    };

    return this.on(event, wrapper);
  }

  /**
   * Removes a specific listener from an event.
   *
   * @param event - The event name
   * @param listener - The callback to remove
   * @returns True if the listener was removed
   */
  off<K extends keyof TEventMap>(
    event: K,
    listener: EventListener<TEventMap[K]>
  ): boolean {
    const set = this.listeners.get(event);
    if (!set) return false;

    return set.delete(listener as EventListener<unknown>);
  }

  /**
   * Emits an event to all registered listeners.
   *
   * @param event - The event name
   * @param payload - The event payload
   */
  emit<K extends keyof TEventMap>(event: K, payload: TEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;

    for (const listener of set) {
      listener(payload);
    }
  }

  /**
   * Removes all listeners for an event, or all events if no event specified.
   *
   * @param event - Optional event name to clear
   */
  removeAllListeners<K extends keyof TEventMap>(event?: K): void {
    if (event !== undefined) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }

  /**
   * Gets the number of listeners for an event.
   *
   * @param event - The event name
   * @returns Number of listeners
   */
  listenerCount<K extends keyof TEventMap>(event: K): number {
    return this.listeners.get(event)?.size ?? 0;
  }
}
