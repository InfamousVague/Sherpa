import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Sherpa, createMemoryAdapter, DisplayType, Position } from '../src/index.js';

describe('Sherpa', () => {
  let sherpa: Sherpa;

  beforeEach(async () => {
    sherpa = new Sherpa({
      storage: createMemoryAdapter(),
    });
    await sherpa.ready;
  });

  describe('initialization', () => {
    it('should create instance', () => {
      expect(sherpa).toBeInstanceOf(Sherpa);
    });

    it('should resolve ready promise', async () => {
      const instance = new Sherpa({
        storage: createMemoryAdapter(),
      });
      await expect(instance.ready).resolves.toBeUndefined();
    });
  });

  describe('step registration', () => {
    it('should register a step', () => {
      sherpa.step('welcome', {
        target: 'header',
        title: 'Welcome',
        display: { type: DisplayType.Tooltip },
      });

      expect(sherpa.getStep('welcome')).toBeDefined();
    });

    it('should register multiple steps', () => {
      sherpa.steps([
        {
          id: 'step1',
          target: 't1',
          title: 'Step 1',
          display: { type: DisplayType.Tooltip },
        },
        {
          id: 'step2',
          target: 't2',
          title: 'Step 2',
          display: { type: DisplayType.Spotlight },
        },
      ]);

      expect(sherpa.getStep('step1')).toBeDefined();
      expect(sherpa.getStep('step2')).toBeDefined();
    });
  });

  describe('tour registration', () => {
    it('should register a tour', () => {
      sherpa.tour('onboarding', {
        start: 'welcome',
        steps: ['welcome', 'create'],
      });

      expect(sherpa.getTour('onboarding')).toBeDefined();
    });

    it('should register multiple tours', () => {
      sherpa.tours([
        { id: 'tour1', start: 's1', steps: ['s1'] },
        { id: 'tour2', start: 's2', steps: ['s2'] },
      ]);

      expect(sherpa.getTour('tour1')).toBeDefined();
      expect(sherpa.getTour('tour2')).toBeDefined();
    });
  });

  describe('start()', () => {
    beforeEach(() => {
      sherpa.step('welcome', {
        target: 'header',
        title: 'Welcome',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('create', {
        target: 'btn',
        title: 'Create',
        display: { type: DisplayType.Spotlight },
      });
      sherpa.tour('onboarding', {
        start: 'welcome',
        steps: ['welcome', 'create'],
      });
    });

    it('should start a tour', async () => {
      await sherpa.start('onboarding');

      expect(sherpa.isActive()).toBe(true);
      expect(sherpa.getCurrentTour()?.id).toBe('onboarding');
      expect(sherpa.getCurrentStep()?.id).toBe('welcome');
    });

    it('should emit tourStart event', async () => {
      const listener = vi.fn();
      sherpa.on('tourStart', listener);

      await sherpa.start('onboarding');

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          tour: expect.objectContaining({ id: 'onboarding' }),
          step: expect.objectContaining({ id: 'welcome' }),
        })
      );
    });

    it('should emit stepChange event', async () => {
      const listener = vi.fn();
      sherpa.on('stepChange', listener);

      await sherpa.start('onboarding');

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          step: expect.objectContaining({ id: 'welcome' }),
          index: 0,
          total: 2,
        })
      );
    });

    it('should throw for unknown tour', async () => {
      await expect(sherpa.start('unknown')).rejects.toThrow('Tour "unknown" not found');
    });
  });

  describe('next()', () => {
    beforeEach(async () => {
      sherpa.step('step1', {
        target: 't1',
        title: 'Step 1',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('step2', {
        target: 't2',
        title: 'Step 2',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('step3', {
        target: 't3',
        title: 'Step 3',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'step1',
        steps: ['step1', 'step2', 'step3'],
      });
      await sherpa.start('test');
    });

    it('should advance to next step', async () => {
      await sherpa.next();

      expect(sherpa.getCurrentStep()?.id).toBe('step2');
    });

    it('should emit stepChange with direction next', async () => {
      const listener = vi.fn();
      sherpa.on('stepChange', listener);

      await sherpa.next();

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          direction: 'next',
        })
      );
    });

    it('should complete tour at end', async () => {
      const listener = vi.fn();
      sherpa.on('tourComplete', listener);

      await sherpa.next();
      await sherpa.next();
      await sherpa.next();

      expect(listener).toHaveBeenCalled();
      expect(sherpa.isActive()).toBe(false);
      expect(sherpa.hasCompleted('test')).toBe(true);
    });
  });

  describe('prev()', () => {
    beforeEach(async () => {
      sherpa.step('step1', {
        target: 't1',
        title: 'Step 1',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('step2', {
        target: 't2',
        title: 'Step 2',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'step1',
        steps: ['step1', 'step2'],
      });
      await sherpa.start('test');
      await sherpa.next();
    });

    it('should go back to previous step', async () => {
      await sherpa.prev();

      expect(sherpa.getCurrentStep()?.id).toBe('step1');
    });

    it('should emit stepChange with direction prev', async () => {
      const listener = vi.fn();
      sherpa.on('stepChange', listener);

      await sherpa.prev();

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          direction: 'prev',
        })
      );
    });

    it('should do nothing at start', async () => {
      await sherpa.prev(); // Go back to step1
      await sherpa.prev(); // Should do nothing

      expect(sherpa.getCurrentStep()?.id).toBe('step1');
    });
  });

  describe('goTo()', () => {
    beforeEach(async () => {
      sherpa.step('step1', {
        target: 't1',
        title: 'Step 1',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('step2', {
        target: 't2',
        title: 'Step 2',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('step3', {
        target: 't3',
        title: 'Step 3',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'step1',
        steps: ['step1', 'step2', 'step3'],
      });
      await sherpa.start('test');
    });

    it('should jump to specific step', async () => {
      await sherpa.goTo('step3');

      expect(sherpa.getCurrentStep()?.id).toBe('step3');
    });

    it('should throw for step not in tour', async () => {
      sherpa.step('other', {
        target: 'o',
        title: 'Other',
        display: { type: DisplayType.Tooltip },
      });

      await expect(sherpa.goTo('other')).rejects.toThrow('not part of tour');
    });
  });

  describe('skip()', () => {
    beforeEach(async () => {
      sherpa.step('step1', {
        target: 't1',
        title: 'Step 1',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('step2', {
        target: 't2',
        title: 'Step 2',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'step1',
        steps: ['step1', 'step2'],
      });
      await sherpa.start('test');
    });

    it('should skip tour', async () => {
      await sherpa.skip();

      expect(sherpa.isActive()).toBe(false);
      expect(sherpa.hasCompleted('test')).toBe(true);
    });

    it('should emit tourSkip event', async () => {
      const listener = vi.fn();
      sherpa.on('tourSkip', listener);

      await sherpa.skip();

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          stepsRemaining: 1,
        })
      );
    });
  });

  describe('dismiss()', () => {
    beforeEach(async () => {
      sherpa.step('step1', {
        target: 't1',
        title: 'Step 1',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'step1',
        steps: ['step1'],
      });
      await sherpa.start('test');
    });

    it('should dismiss current step', async () => {
      await sherpa.dismiss();

      expect(sherpa.isActive()).toBe(false);
    });

    it('should emit dismiss event', async () => {
      const listener = vi.fn();
      sherpa.on('dismiss', listener);

      await sherpa.dismiss();

      expect(listener).toHaveBeenCalled();
    });
  });

  describe('show()', () => {
    beforeEach(() => {
      sherpa.step('standalone', {
        target: 'target',
        title: 'Standalone',
        display: { type: DisplayType.Tooltip },
      });
    });

    it('should show ad-hoc step', async () => {
      const listener = vi.fn();
      sherpa.on('stepChange', listener);

      await sherpa.show('standalone');

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          tour: null,
          step: expect.objectContaining({ id: 'standalone' }),
        })
      );
    });
  });

  describe('getProgress()', () => {
    beforeEach(async () => {
      sherpa.step('step1', {
        target: 't1',
        title: 'Step 1',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('step2', {
        target: 't2',
        title: 'Step 2',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'step1',
        steps: ['step1', 'step2'],
      });
    });

    it('should return null when no tour active', () => {
      expect(sherpa.getProgress()).toBeNull();
    });

    it('should return progress', async () => {
      await sherpa.start('test');

      expect(sherpa.getProgress()).toEqual({ index: 0, total: 2 });

      await sherpa.next();

      expect(sherpa.getProgress()).toEqual({ index: 1, total: 2 });
    });
  });

  describe('validate()', () => {
    it('should return valid for correct setup', () => {
      sherpa.step('step1', {
        target: 't1',
        title: 'Step 1',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'step1',
        steps: ['step1'],
      });

      const result = sherpa.validate();
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return errors for missing steps', () => {
      sherpa.tour('test', {
        start: 'missing',
        steps: ['missing'],
      });

      const result = sherpa.validate();
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('reset()', () => {
    it('should reset all state', async () => {
      sherpa.step('step1', {
        target: 't1',
        title: 'Step 1',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'step1',
        steps: ['step1'],
      });

      await sherpa.start('test');
      await sherpa.complete();
      await sherpa.reset();

      expect(sherpa.hasCompleted('test')).toBe(false);
    });
  });

  describe('context', () => {
    it('should pass context to step resolvers', async () => {
      sherpa.step('conditional', {
        target: 't',
        title: 'Conditional',
        display: { type: DisplayType.Tooltip },
        next: (ctx) => (ctx as any).isAdmin ? 'admin' : 'user',
      });
      sherpa.step('admin', {
        target: 'a',
        title: 'Admin',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.step('user', {
        target: 'u',
        title: 'User',
        display: { type: DisplayType.Tooltip },
      });
      sherpa.tour('test', {
        start: 'conditional',
        steps: ['conditional', 'admin', 'user'],
      });

      sherpa.setContext({ isAdmin: true });
      await sherpa.start('test');
      await sherpa.next();

      expect(sherpa.getCurrentStep()?.id).toBe('admin');
    });
  });
});
