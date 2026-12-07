import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../src/server.js';

describe('Ping Pong HTTP server', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = createAppServer();
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', resolve);
    });
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('responds with 200 JSON on /health', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.ok(body.node.startsWith('v'));
  });

  it('serves index.html at /', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') ?? '', /text\/html/);
    const html = await res.text();
    assert.match(html, /Ping Pong/);
    assert.match(html, /gameCanvas/);
  });

  it('serves game.js and main.js as JavaScript modules', async () => {
    const gameRes = await fetch(`${baseUrl}/game.js`);
    assert.equal(gameRes.status, 200);
    assert.match(gameRes.headers.get('content-type') ?? '', /javascript/);

    const mainRes = await fetch(`${baseUrl}/main.js`);
    assert.equal(mainRes.status, 200);
    assert.match(mainRes.headers.get('content-type') ?? '', /javascript/);
  });

  it('returns 404 for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/does-not-exist`);
    assert.equal(res.status, 404);
  });
});
