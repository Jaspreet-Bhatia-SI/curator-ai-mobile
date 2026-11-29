import { CapacitorHttp } from '@capacitor/core';

// Universal HTTP helper using native Android OKHttp to bypass all WebView CORS and origin blocks
export async function nativeGet(url, headers = {}) {
  try {
    const res = await CapacitorHttp.get({
      url,
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        ...headers
      }
    });

    let parsedData = res.data;
    if (typeof parsedData === 'string') {
      try {
        parsedData = JSON.parse(parsedData);
      } catch (e) {
        // Keep as string
      }
    }

    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      data: parsedData
    };
  } catch (err) {
    console.warn(`Native GET failed for ${url}, attempting standard fetch fallback:`, err.message);
    const fallbackRes = await fetch(url, { headers });
    const fallbackData = await fallbackRes.json().catch(() => ({}));
    return {
      ok: fallbackRes.ok,
      status: fallbackRes.status,
      data: fallbackData
    };
  }
}

export async function nativePost(url, body, headers = {}) {
  try {
    const res = await CapacitorHttp.post({
      url,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...headers
      },
      data: body
    });

    let parsedData = res.data;
    if (typeof parsedData === 'string') {
      try {
        parsedData = JSON.parse(parsedData);
      } catch (e) {
        // Keep as string
      }
    }

    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      data: parsedData
    };
  } catch (err) {
    console.warn(`Native POST failed for ${url}, attempting standard fetch fallback:`, err.message);
    const fallbackRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body)
    });
    const fallbackData = await fallbackRes.json().catch(() => ({}));
    return {
      ok: fallbackRes.ok,
      status: fallbackRes.status,
      data: fallbackData
    };
  }
}
