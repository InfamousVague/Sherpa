import { describe, it, expect, beforeEach } from 'vitest';
import { Navigator } from '../../src/core/navigation/Navigator.js';
import { StepRegistry } from '../../src/core/steps/StepRegistry.js';
import { DisplayType, type Step } from '../../src/core/steps/types.js';
import type { Tour } from '../../src/core/tours/types.js';
import type { NavigationState } from '../../src/core/navigation/types.js';

describe('Navigator', () => {
  let navigator: Navigator;
  let stepRegistry: StepRegistry;

  const createStep = (id: string, next?: Step['next']): Step => ({
    id,
    target: `target-${id}`,
    title: `Step ${id}`,
    display: { type: DisplayType.Tooltip },
    next,
  });

  const testTour: Tour = {
    id: 'test-tour',
    start: 'step1',
    steps: ['step1', 'step2', 'step3'],
  };

  beforeEach(() => {
    stepRegistry = new StepRegistry();
    stepRegistry.register('step1', createStep('step1', 'step2'));
    stepRegistry.register('step2', createStep('step2', 'step3'));
    stepRegistry.register('step3', createStep('step3', null));
    stepRegistry.register('step4', createStep('step4'));

    navigator = new Navigator({ stepRegistry });
  });

  describe('getStepIndex()', () => {
    it('should return correct index', () => {
      expect(navigator.getStepIndex(testTour, 'step1')).toBe(0);
      expect(navigator.getStepIndex(testTour, 'step2')).toBe(1);
      expect(navigator.getStepIndex(testTour, 'step3')).toBe(2);
    });

    it('should return -1 for unknown step', () => {
      expect(navigator.getStepIndex(testTour, 'unknown')).toBe(-1);
    });
  });

  describe('resolveNextStep()', () => {
    it('should return string next', () => {
      const step = stepRegistry.get('step1')!;
      const state: NavigationState = {
        tour: testTour,
        step,
        index: 0,
        total: 3,
        completedSteps: [],
      };

      expect(navigator.resolveNextStep(step, state)).toBe('step2');
    });

    it('should return null for null next', () => {
      const step = stepRegistry.get('step3')!;
      const state: NavigationState = {
        tour: testTour,
        step,
        index: 2,
        total: 3,
        completedSteps: [],
      };

      expect(navigator.resolveNextStep(step, state)).toBeNull();
    });

    it('should call resolver function', () => {
      const resolver = (ctx: any) => ctx.index === 0 ? 'step2' : 'step3';
      stepRegistry.register('dynamic', createStep('dynamic', resolver));

      const step = stepRegistry.get('dynamic')!;
      const state: NavigationState = {
        tour: testTour,
        step,
        index: 0,
        total: 3,
        completedSteps: [],
      };

      expect(navigator.resolveNextStep(step, state)).toBe('step2');
    });

    it('should pass custom context to resolver', () => {
      const resolver = (ctx: any) => ctx.isAdmin ? 'admin-step' : 'user-step';
      stepRegistry.register('conditional', createStep('conditional', resolver));

      const step = stepRegistry.get('conditional')!;
      const state: NavigationState = {
        tour: testTour,
        step,
        index: 0,
        total: 3,
        completedSteps: [],
      };

      expect(navigator.resolveNextStep(step, state, { isAdmin: true })).toBe('admin-step');
      expect(navigator.resolveNextStep(step, state, { isAdmin: false })).toBe('user-step');
    });
  });

  describe('getNextStepInTour()', () => {
    it('should return next step in tour order', () => {
      const state: NavigationState = {
        tour: testTour,
        step: stepRegistry.get('step1')!,
        index: 0,
        total: 3,
        completedSteps: [],
      };

      expect(navigator.getNextStepInTour(testTour, 'step1', state)).toBe('step2');
    });

    it('should return null at end of tour', () => {
      const state: NavigationState = {
        tour: testTour,
        step: stepRegistry.get('step3')!,
        index: 2,
        total: 3,
        completedSteps: [],
      };

      expect(navigator.getNextStepInTour(testTour, 'step3', state)).toBeNull();
    });
  });

  describe('getPrevStepInTour()', () => {
    it('should return previous step', () => {
      expect(navigator.getPrevStepInTour(testTour, 'step2')).toBe('step1');
      expect(navigator.getPrevStepInTour(testTour, 'step3')).toBe('step2');
    });

    it('should return null at start of tour', () => {
      expect(navigator.getPrevStepInTour(testTour, 'step1')).toBeNull();
    });
  });

  describe('canGoNext()', () => {
    it('should return true when next exists', () => {
      const state: NavigationState = {
        tour: testTour,
        step: stepRegistry.get('step1')!,
        index: 0,
        total: 3,
        completedSteps: [],
      };

      expect(navigator.canGoNext(testTour, 'step1', state)).toBe(true);
    });

    it('should return false at end', () => {
      const state: NavigationState = {
        tour: testTour,
        step: stepRegistry.get('step3')!,
        index: 2,
        total: 3,
        completedSteps: [],
      };

      expect(navigator.canGoNext(testTour, 'step3', state)).toBe(false);
    });
  });

  describe('canGoPrev()', () => {
    it('should return true when prev exists', () => {
      expect(navigator.canGoPrev(testTour, 'step2')).toBe(true);
    });

    it('should return false at start', () => {
      expect(navigator.canGoPrev(testTour, 'step1')).toBe(false);
    });
  });

  describe('isStepInTour()', () => {
    it('should return true for step in tour', () => {
      expect(navigator.isStepInTour(testTour, 'step1')).toBe(true);
    });

    it('should return false for step not in tour', () => {
      expect(navigator.isStepInTour(testTour, 'step4')).toBe(false);
    });
  });

  describe('getRemainingSteps()', () => {
    it('should return correct remaining count', () => {
      expect(navigator.getRemainingSteps(testTour, 'step1')).toBe(2);
      expect(navigator.getRemainingSteps(testTour, 'step2')).toBe(1);
      expect(navigator.getRemainingSteps(testTour, 'step3')).toBe(0);
    });
  });

  describe('buildNavigationState()', () => {
    it('should build correct state', () => {
      const step = stepRegistry.get('step2')!;
      const state = navigator.buildNavigationState(testTour, step, ['step1']);

      expect(state.tour).toBe(testTour);
      expect(state.step).toBe(step);
      expect(state.index).toBe(1);
      expect(state.total).toBe(3);
      expect(state.completedSteps).toContain('step1');
    });

    it('should handle null tour', () => {
      const step = stepRegistry.get('step1')!;
      const state = navigator.buildNavigationState(null, step, []);

      expect(state.tour).toBeNull();
      expect(state.index).toBe(0);
      expect(state.total).toBe(1);
    });
  });
});
