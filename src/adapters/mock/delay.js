export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function mockDelay(min = 400, max = 900) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return wait(ms);
}
