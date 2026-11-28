const KEY = 'myway:calculator-example-once';

export function requestCalculatorExample() {
  try {
    sessionStorage.setItem(KEY, 'psychometric-example');
  } catch {
    /* Optional prefill. */
  }
}

export function consumeCalculatorExample() {
  try {
    const requested = sessionStorage.getItem(KEY) === 'psychometric-example';
    sessionStorage.removeItem(KEY);
    return requested;
  } catch {
    return false;
  }
}
