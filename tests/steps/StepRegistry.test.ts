import { describe, it, expect, beforeEach } from 'vitest';
import { StepRegistry } from '../../src/core/steps/StepRegistry.js';
import { DisplayType, type Step } from '../../src/core/steps/types.js';

describe('StepRegistry', () => {
  let registry: StepRegistry;

  const testStep: Step = {
    id: 'test-step',
    target: 'test-target',
    title: 'Test Step',
    content: 'Test content',
    display: { type: DisplayType.Tooltip },
  };

  beforeEach(() => {
    registry = new StepRegistry();
  });

  describe('register()', () => {
    it('should register a step', () => {
      registry.register('test', {
        target: 'test-target',
        title: 'Test Step',
        display: { type: DisplayType.Tooltip },
      });

      const step = registry.get('test');
      expect(step).toBeDefined();
      expect(step?.id).toBe('test');
      expect(step?.target).toBe('test-target');
    });

    it('should throw on duplicate ID', () => {
      registry.register('test', testStep);

      expect(() => registry.register('test', testStep)).toThrow(
        'Step with id "test" is already registered'
      );
    });
  });

  describe('registerAll()', () => {
    it('should register multiple steps', () => {
      const steps: Step[] = [
        { ...testStep, id: 'step1' },
        { ...testStep, id: 'step2' },
      ];

      registry.registerAll(steps);

      expect(registry.get('step1')).toBeDefined();
      expect(registry.get('step2')).toBeDefined();
    });

    it('should throw on duplicate and not register any', () => {
      registry.register('step1', testStep);

      const steps: Step[] = [
        { ...testStep, id: 'step1' },
        { ...testStep, id: 'step2' },
      ];

      expect(() => registry.registerAll(steps)).toThrow();
      expect(registry.get('step2')).toBeUndefined();
    });
  });

  describe('get()', () => {
    it('should return step by ID', () => {
      registry.register('test', testStep);

      const step = registry.get('test');
      expect(step?.title).toBe('Test Step');
    });

    it('should return undefined for unknown ID', () => {
      expect(registry.get('unknown')).toBeUndefined();
    });
  });

  describe('has()', () => {
    it('should return true for existing step', () => {
      registry.register('test', testStep);

      expect(registry.has('test')).toBe(true);
    });

    it('should return false for unknown step', () => {
      expect(registry.has('unknown')).toBe(false);
    });
  });

  describe('getAll()', () => {
    it('should return empty array when empty', () => {
      expect(registry.getAll()).toEqual([]);
    });

    it('should return all steps', () => {
      registry.register('step1', testStep);
      registry.register('step2', { ...testStep, title: 'Step 2' });

      const all = registry.getAll();
      expect(all).toHaveLength(2);
    });
  });

  describe('unregister()', () => {
    it('should remove a step', () => {
      registry.register('test', testStep);
      const result = registry.unregister('test');

      expect(result).toBe(true);
      expect(registry.get('test')).toBeUndefined();
    });

    it('should return false for unknown step', () => {
      expect(registry.unregister('unknown')).toBe(false);
    });
  });

  describe('clear()', () => {
    it('should remove all steps', () => {
      registry.register('step1', testStep);
      registry.register('step2', testStep);
      registry.clear();

      expect(registry.count).toBe(0);
    });
  });

  describe('count', () => {
    it('should return correct count', () => {
      expect(registry.count).toBe(0);

      registry.register('step1', testStep);
      expect(registry.count).toBe(1);

      registry.register('step2', testStep);
      expect(registry.count).toBe(2);
    });
  });
});
