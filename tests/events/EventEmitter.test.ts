import { describe, it, expect, vi } from 'vitest';
import { EventEmitter } from '../../src/core/events/EventEmitter.js';

interface TestEventMap {
  test: { value: number };
  other: { message: string };
}

describe('EventEmitter', () => {
  describe('on()', () => {
    it('should add a listener', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener = vi.fn();

      emitter.on('test', listener);
      emitter.emit('test', { value: 42 });

      expect(listener).toHaveBeenCalledWith({ value: 42 });
    });

    it('should return unsubscribe function', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener = vi.fn();

      const unsubscribe = emitter.on('test', listener);
      unsubscribe();
      emitter.emit('test', { value: 42 });

      expect(listener).not.toHaveBeenCalled();
    });

    it('should support multiple listeners', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener1 = vi.fn();
      const listener2 = vi.fn();

      emitter.on('test', listener1);
      emitter.on('test', listener2);
      emitter.emit('test', { value: 42 });

      expect(listener1).toHaveBeenCalled();
      expect(listener2).toHaveBeenCalled();
    });
  });

  describe('once()', () => {
    it('should fire only once', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener = vi.fn();

      emitter.once('test', listener);
      emitter.emit('test', { value: 1 });
      emitter.emit('test', { value: 2 });

      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith({ value: 1 });
    });

    it('should return unsubscribe function', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener = vi.fn();

      const unsubscribe = emitter.once('test', listener);
      unsubscribe();
      emitter.emit('test', { value: 42 });

      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('off()', () => {
    it('should remove a listener', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener = vi.fn();

      emitter.on('test', listener);
      emitter.off('test', listener);
      emitter.emit('test', { value: 42 });

      expect(listener).not.toHaveBeenCalled();
    });

    it('should return true when listener removed', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener = vi.fn();

      emitter.on('test', listener);
      const result = emitter.off('test', listener);

      expect(result).toBe(true);
    });

    it('should return false when listener not found', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener = vi.fn();

      const result = emitter.off('test', listener);

      expect(result).toBe(false);
    });
  });

  describe('emit()', () => {
    it('should do nothing if no listeners', () => {
      const emitter = new EventEmitter<TestEventMap>();

      // Should not throw
      emitter.emit('test', { value: 42 });
    });

    it('should pass payload to listeners', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener = vi.fn();

      emitter.on('test', listener);
      emitter.emit('test', { value: 123 });

      expect(listener).toHaveBeenCalledWith({ value: 123 });
    });
  });

  describe('removeAllListeners()', () => {
    it('should remove all listeners for an event', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener1 = vi.fn();
      const listener2 = vi.fn();

      emitter.on('test', listener1);
      emitter.on('test', listener2);
      emitter.removeAllListeners('test');
      emitter.emit('test', { value: 42 });

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).not.toHaveBeenCalled();
    });

    it('should remove all listeners when no event specified', () => {
      const emitter = new EventEmitter<TestEventMap>();
      const listener1 = vi.fn();
      const listener2 = vi.fn();

      emitter.on('test', listener1);
      emitter.on('other', listener2);
      emitter.removeAllListeners();
      emitter.emit('test', { value: 42 });
      emitter.emit('other', { message: 'hello' });

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).not.toHaveBeenCalled();
    });
  });

  describe('listenerCount()', () => {
    it('should return 0 for no listeners', () => {
      const emitter = new EventEmitter<TestEventMap>();

      expect(emitter.listenerCount('test')).toBe(0);
    });

    it('should return correct count', () => {
      const emitter = new EventEmitter<TestEventMap>();

      emitter.on('test', vi.fn());
      emitter.on('test', vi.fn());

      expect(emitter.listenerCount('test')).toBe(2);
    });
  });
});
