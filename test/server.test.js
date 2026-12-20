const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { createServer } = require('node:net');
const { once } = require('node:events');
const path = require('node:path');
const { test } = require('node:test');

async function findAvailablePort() {
  const probe = createServer();
  await new Promise((resolve, reject) => {
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', resolve);
  });

  const address = probe.address();
  assert.ok(address && typeof address === 'object');
  await new Promise((resolve, reject) => {
    probe.close(error => error ? reject(error) : resolve());
  });
  return address.port;
}

async function startServer(t) {
  const port = await findAvailablePort();
  const root = path.join(__dirname, '..');
  const generatedDataFiles = [
    path.join(root, 'data', 'orders.json'),
    path.join(root, 'data', 'sessions.json')
  ].filter(file => !fs.existsSync(file));
  const child = spawn(process.execPath, ['server.js'], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(port),
      COUNTER_PIN: '',
      COUNTER_PASSWORD: ''
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let output = '';
  child.stdout.setEncoding('utf8').on('data', chunk => { output += chunk; });
  child.stderr.setEncoding('utf8').on('data', chunk => { output += chunk; });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await once(child, 'exit');
    }
    for (const file of generatedDataFiles) fs.rmSync(file, { force: true });
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error(`Server exited before becoming ready: ${output}`);
    }
    try {
      const response = await fetch(`${baseUrl}/`);
      if (response.ok) return baseUrl;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }
  throw new Error(`Server did not become ready: ${output}`);
}

test('public defaults remain available and counter login fails closed without credentials', async t => {
  const baseUrl = await startServer(t);
  const homeResponse = await fetch(`${baseUrl}/`);
  assert.equal(homeResponse.status, 200);
  assert.match(await homeResponse.text(), /9734573323@ybl/);

  const settingsResponse = await fetch(`${baseUrl}/api/settings`);
  assert.equal(settingsResponse.status, 200);
  const { settings } = await settingsResponse.json();
  assert.equal(settings.contact.phone, '9734573323');

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin: 'invalid', password: 'invalid' })
  });
  assert.equal(loginResponse.status, 503);
  assert.deepEqual(await loginResponse.json(), {
    success: false,
    error: 'Counter authentication is not configured'
  });
});
