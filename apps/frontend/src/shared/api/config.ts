export const authHeaders = () => {
  return { 
    'Content-Type': 'application/json'
  };
};

export const clientAuthHeaders = () => {
  return { 
    'Content-Type': 'application/json'
  };
};

export const fetchWrapper = async (url: string | URL, options: any = {}, retries = 5, delay = 500): Promise<Response> => {
  const fetchOptions = {
    ...options,
    credentials: 'init' in options && options.credentials ? options.credentials : 'include',
  };

  const isGetOrHead = !options.method || options.method === 'GET' || options.method === 'HEAD';

  try {
    const res = await fetch(url, fetchOptions);
    // If backend is still warming up (502 or 503) and request is GET, retry
    if ((res.status === 502 || res.status === 503) && retries > 0 && isGetOrHead) {
      await new Promise(r => setTimeout(r, delay));
      return fetchWrapper(url, options, retries - 1, delay * 1.5);
    }
    return res;
  } catch (err) {
    if (retries > 0 && isGetOrHead) {
      await new Promise(r => setTimeout(r, delay));
      return fetchWrapper(url, options, retries - 1, delay * 1.5);
    }
    throw err;
  }
};
