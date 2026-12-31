import { createServer } from 'node:http';

/** A small API of our own: answers come from a list, and every call is kept to look at. */
export async function serve(t, answer) {
  const calls = [];
  const server = createServer(async (request, response) => {
    let body = '';
    for await (const c of request) body += c;
    const url = new URL(request.url, 'http://test');
    const call = { method: request.method, path: decodeURIComponent(url.pathname), query: Object.fromEntries(url.searchParams), headers: request.headers, body: body ? JSON.parse(body) : null };
    calls.push(call);
    const [status, sent, headers = {}] = typeof answer === 'function' ? answer(call, calls.length) : answer[Math.min(calls.length, answer.length) - 1];
    if (status === 0) return request.socket.destroy();
    response.writeHead(status, { 'content-type': 'application/json', ...headers });
    return response.end(typeof sent === 'string' ? sent : JSON.stringify(sent));
  });
  await new Promise(done => { server.listen(0, '127.0.0.1', done); });
  t.after(() => { server.closeAllConnections?.(); server.close(); });
  return { calls, baseUrl: `http://127.0.0.1:${server.address().port}` };
}
