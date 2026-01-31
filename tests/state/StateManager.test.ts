import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StateManager } from '../../src/core/state/StateManager.js';
import { createInitialState, type SherpaState } from '../../src/core/state/types.js';

describe('StateManager', () => {
  let state: SherpaState;
  let saveState: ReturnType<typeof vi.fn>;
  let manager: StateManager;

  beforeEach(() => {
    state = createInitialState();
    saveState = vi.fn().mockResolvedValue(undefined);
    manager = new StateManager({
      getState: () => state,
      saveState,
    });
  });

  describe('setActiveTour()', () => {
    it('should set active tour', async () => {
      await manager.setActiveTour('tour1', 'step1', 0);

      const active = manager.getActiveTour();
      expect(active?.tourId).toBe('tour1');
      expect(active?.stepId).toBe('step1');
      expect(active?.stepIndex).toBe(0);
      expect(active?.startedAt).toBeDefined();
    });

    it('should save state', async () => {
      await manager.setActiveTour('tour1', 'step1', 0);

      expect(saveState).toHaveBeenCalled();
    });
  });

  describe('updateCurrentStep()', () => {
    it('should update current step', async () => {
      await manager.setActiveTour('tour1', 'step1', 0);
      await manager.updateCurrentStep('step2', 1);

      const active = manager.getActiveTour();
      expect(active?.stepId).toBe('step2');
      expect(active?.stepIndex).toBe(1);
    });

    it('should do nothing if no active tour', async () => {
      await manager.updateCurrentStep('step2', 1);

      expect(manager.getActiveTour()).toBeNull();
    });
  });

  describe('clearActiveTour()', () => {
    it('should clear active tour', async () => {
      await manager.setActiveTour('tour1', 'step1', 0);
      await manager.clearActiveTour();

      expect(manager.getActiveTour()).toBeNull();
    });
  });

  describe('hasActiveTour()', () => {
    it('should return false when no tour', () => {
      expect(manager.hasActiveTour()).toBe(false);
    });

    it('should return true when tour active', async () => {
      await manager.setActiveTour('tour1', 'step1', 0);

      expect(manager.hasActiveTour()).toBe(true);
    });
  });

  describe('markTourComplete()', () => {
    it('should mark tour complete', async () => {
      await manager.markTourComplete('tour1');

      expect(manager.isTourComplete('tour1')).toBe(true);
    });

    it('should track skipped state', async () => {
      await manager.markTourComplete('tour1', true);

      const record = manager.getTourCompletion('tour1');
      expect(record?.skipped).toBe(true);
    });
  });

  describe('markStepComplete()', () => {
    it('should mark step complete', async () => {
      await manager.markStepComplete('step1');

      expect(manager.isStepComplete('step1')).toBe(true);
    });
  });

  describe('getCompletedStepIds()', () => {
    it('should return all completed step IDs', async () => {
      await manager.markStepComplete('step1');
      await manager.markStepComplete('step2');

      const ids = manager.getCompletedStepIds();
      expect(ids).toContain('step1');
      expect(ids).toContain('step2');
    });
  });

  describe('getCompletedTourIds()', () => {
    it('should return all completed tour IDs', async () => {
      await manager.markTourComplete('tour1');
      await manager.markTourComplete('tour2');

      const ids = manager.getCompletedTourIds();
      expect(ids).toContain('tour1');
      expect(ids).toContain('tour2');
    });
  });

  describe('reset()', () => {
    it('should reset all state', async () => {
      await manager.setActiveTour('tour1', 'step1', 0);
      await manager.markTourComplete('tour1');
      await manager.markStepComplete('step1');

      await manager.reset();

      expect(manager.hasActiveTour()).toBe(false);
      expect(manager.isTourComplete('tour1')).toBe(false);
      expect(manager.isStepComplete('step1')).toBe(false);
    });
  });

  describe('resetCompletions()', () => {
    it('should reset completions but keep active tour', async () => {
      await manager.setActiveTour('tour1', 'step1', 0);
      await manager.markTourComplete('tour2');

      await manager.resetCompletions();

      expect(manager.hasActiveTour()).toBe(true);
      expect(manager.isTourComplete('tour2')).toBe(false);
    });
  });
});
