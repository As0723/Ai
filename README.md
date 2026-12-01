export default {
  async fetch(request) {
    const TARGET_API = "https://你的目标API地址/v1"; // 修改这里
    const url = new URL(request.url);
    const targetUrl = new URL(TARGET_API + url.pathname + url.search);
    
    const modifiedRequest = new Request(targetUrl, {
      method: request.method,
      headers: request.headers,
      body: request.body,
    });
    
    const response = await fetch(modifiedRequest);
    const modifiedHeaders = new Headers(response.headers);
    modifiedHeaders.set("Access-Control-Allow-Origin", "*");
    modifiedHeaders.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    modifiedHeaders.set("Access-Control-Allow-Headers", "*");
    
    return new Response(response.body, {
      status: response.status,
      headers: modifiedHeaders,
    });
  },
};# Ai