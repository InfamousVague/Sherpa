import { describe, it, expect, beforeEach } from 'vitest';
import { TourRegistry } from '../../src/core/tours/TourRegistry.js';
import { StepRegistry } from '../../src/core/steps/StepRegistry.js';
import { DisplayType, type Step } from '../../src/core/steps/types.js';
import type { Tour } from '../../src/core/tours/types.js';

describe('TourRegistry', () => {
  let registry: TourRegistry;
  let stepRegistry: StepRegistry;

  const testTour: Tour = {
    id: 'test-tour',
    start: 'step1',
    steps: ['step1', 'step2', 'step3'],
  };

  const testStep: Step = {
    id: 'step1',
    target: 'target',
    title: 'Step',
    display: { type: DisplayType.Tooltip },
  };

  beforeEach(() => {
    registry = new TourRegistry();
    stepRegistry = new StepRegistry();
  });

  describe('register()', () => {
    it('should register a tour', () => {
      registry.register('test', { start: 'step1', steps: ['step1'] });

      const tour = registry.get('test');
      expect(tour).toBeDefined();
      expect(tour?.id).toBe('test');
    });

    it('should throw on duplicate ID', () => {
      registry.register('test', testTour);

      expect(() => registry.register('test', testTour)).toThrow(
        'Tour with id "test" is already registered'
      );
    });
  });

  describe('registerAll()', () => {
    it('should register multiple tours', () => {
      const tours: Tour[] = [
        { ...testTour, id: 'tour1' },
        { ...testTour, id: 'tour2' },
      ];

      registry.registerAll(tours);

      expect(registry.get('tour1')).toBeDefined();
      expect(registry.get('tour2')).toBeDefined();
    });
  });

  describe('get()', () => {
    it('should return tour by ID', () => {
      registry.register('test', testTour);

      const tour = registry.get('test');
      expect(tour?.start).toBe('step1');
    });

    it('should return undefined for unknown ID', () => {
      expect(registry.get('unknown')).toBeUndefined();
    });
  });

  describe('has()', () => {
    it('should return true for existing tour', () => {
      registry.register('test', testTour);

      expect(registry.has('test')).toBe(true);
    });

    it('should return false for unknown tour', () => {
      expect(registry.has('unknown')).toBe(false);
    });
  });

  describe('validate()', () => {
    it('should return no errors for valid tour', () => {
      stepRegistry.register('step1', testStep);
      stepRegistry.register('step2', testStep);
      stepRegistry.register('step3', testStep);

      const tour: Tour = {
        id: 'valid',
        start: 'step1',
        steps: ['step1', 'step2', 'step3'],
      };

      const errors = registry.validate(tour, stepRegistry);
      expect(errors).toHaveLength(0);
    });

    it('should detect missing steps', () => {
      stepRegistry.register('step1', testStep);

      const tour: Tour = {
        id: 'invalid',
        start: 'step1',
        steps: ['step1', 'step2', 'step3'],
      };

      const errors = registry.validate(tour, stepRegistry);
      expect(errors).toHaveLength(1);
      expect(errors[0].missingSteps).toContain('step2');
      expect(errors[0].missingSteps).toContain('step3');
    });

    it('should detect start step not in steps array', () => {
      stepRegistry.register('step1', testStep);
      stepRegistry.register('step2', testStep);

      const tour: Tour = {
        id: 'invalid',
        start: 'step1',
        steps: ['step2'], // start not in steps
      };

      const errors = registry.validate(tour, stepRegistry);
      expect(errors.some(e => e.message.includes('not in the steps array'))).toBe(true);
    });
  });

  describe('validateAll()', () => {
    it('should validate all registered tours', () => {
      stepRegistry.register('step1', testStep);

      registry.register('tour1', {
        start: 'step1',
        steps: ['step1'],
      });

      registry.register('tour2', {
        start: 'step1',
        steps: ['step1', 'missing'],
      });

      const errors = registry.validateAll(stepRegistry);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('unregister()', () => {
    it('should remove a tour', () => {
      registry.register('test', testTour);
      const result = registry.unregister('test');

      expect(result).toBe(true);
      expect(registry.get('test')).toBeUndefined();
    });
  });

  describe('clear()', () => {
    it('should remove all tours', () => {
      registry.register('tour1', testTour);
      registry.register('tour2', testTour);
      registry.clear();

      expect(registry.count).toBe(0);
    });
  });
});
