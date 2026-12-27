export async function httpRequest(path, options = {}) {
  const err = new Error(`HTTP adapter not implemented for ${options.method || 'GET'} /api${path}`);
  err.code = 'NOT_IMPLEMENTED';
  throw err;
}

export function stubNotImplemented(name) {
  return async () => ({
    ok: false,
    code: 'NOT_IMPLEMENTED',
    message: `Service "${name}" is not connected to a live backend yet.`,
  });
}
