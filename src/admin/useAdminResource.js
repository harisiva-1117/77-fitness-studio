import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Small data hook for admin screens: loading/error/empty handling and a
 * manual reload trigger. The loader is stored in a ref so inline arrow
 * loaders don't restart the effect on every render.
 */
export function useAdminResource(loader, deps = []) {
  const loaderRef = useRef(loader);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const depsKey = JSON.stringify(deps);

  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.resolve()
      .then(() => loaderRef.current())
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Unable to load data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [version, depsKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data, loading, error, reload, setData };
}
