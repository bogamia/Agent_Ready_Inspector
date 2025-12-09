/**
 * Fetches HTML from a URL.
 * In a real backend environment, this would be a server-side fetch.
 * For this client-side demo, we use a CORS proxy to bypass browser restrictions.
 * We implement a fallback strategy using multiple proxies to increase reliability.
 */
export const fetchPageHtml = async (url: string): Promise<string> => {
  let targetUrl = url.trim();
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    targetUrl = 'https://' + targetUrl;
  }

  try {
    new URL(targetUrl);
  } catch (e) {
    throw new Error("Invalid URL format. Please ensure it starts with http:// or https://");
  }

  const errors: string[] = [];
  const timeoutMs = 8000; // 8 second timeout per proxy

  const fetchWithTimeout = async (url: string, options: RequestInit = {}) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(id);
      return response;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  };

  // Strategy 1: allorigins.win (raw)
  // Usually most reliable for raw text content and handles redirects well.
  try {
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;
    const response = await fetchWithTimeout(proxyUrl);
    if (response.ok) {
      const text = await response.text();
      // Basic check to ensure we didn't get an empty error page
      if (text && text.length > 50) return text;
    }
    errors.push(`allorigins(raw): ${response.status}`);
  } catch (e: any) {
    errors.push(`allorigins(raw) error: ${e.message}`);
  }

  // Strategy 2: corsproxy.io
  // Often fast but can be flaky or blocked by some networks.
  try {
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`;
    const response = await fetchWithTimeout(proxyUrl);
    if (response.ok) {
      const text = await response.text();
      if (text && text.length > 50) return text;
    }
    errors.push(`corsproxy.io: ${response.status}`);
  } catch (e: any) {
    errors.push(`corsproxy.io error: ${e.message}`);
  }

  // Strategy 3: CodeTabs
  // Good backup but has rate limits.
  try {
    const proxyUrl = `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(targetUrl)}`;
    const response = await fetchWithTimeout(proxyUrl);
    if (response.ok) {
      const text = await response.text();
      if (text && text.length > 50) return text;
    }
    errors.push(`codetabs: ${response.status}`);
  } catch (e: any) {
    errors.push(`codetabs error: ${e.message}`);
  }

  console.error("Fetch failures details:", errors);
  
  // Return a meaningful error to the UI
  throw new Error(
    `Failed to fetch content from ${targetUrl}. \n` +
    `This is likely due to CORS restrictions or the website blocking automated access.\n` +
    `Debug info: ${errors[0]}`
  );
};
