import { useEffect, useState } from 'react';

/** Simple seconds countdown. start(n) restarts it. */
export default function useCountdown() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return undefined;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, (n) => setLeft(n)];
}
