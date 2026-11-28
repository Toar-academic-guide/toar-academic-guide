// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import { consumeCalculatorExample, requestCalculatorExample } from './calculatorExamplePrefill';

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});
it('passes a one-time example instruction without a URL or saved-profile write', () => {
  localStorage.setItem('existing-profile', 'unchanged');
  const href = location.href;
  requestCalculatorExample();
  expect(consumeCalculatorExample()).toBe(true);
  expect(consumeCalculatorExample()).toBe(false);
  expect(sessionStorage.length).toBe(0);
  expect(localStorage.getItem('existing-profile')).toBe('unchanged');
  expect(localStorage.length).toBe(1);
  expect(location.href).toBe(href);
});
