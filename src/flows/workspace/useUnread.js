import { useEffect, useState } from 'react';
import * as filesService from '../../services/files.js';

/** Unread notification count for the AppBar bell dot. */
export default function useUnread() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let live = true;
    filesService.listNotifications().then((res) => {
      if (live && res.ok) setCount(res.data.filter((n) => !n.read).length);
    });
    return () => { live = false; };
  }, []);
  return count;
}
