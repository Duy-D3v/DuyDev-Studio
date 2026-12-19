import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/app.js';
import { closeTaskQueue } from '../../src/queues/task.queue.js';

describe('Studocu Document Stream Hardened Headers', () => {
  let app: FastifyInstance;
  const originalFetch = global.fetch;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    global.fetch = originalFetch;
    await app.close();
    await closeTaskQueue();
  });

  it('enforces Content-Type: application/pdf and pure Content-Disposition: inline without filename=', async () => {
    // Mock upstream Python backend returning application/x-viewer-data
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('/api/document-stream')) {
        return new Response(Buffer.from('%PDF-1.4 dummy pdf content'), {
          status: 200,
          headers: {
            'Content-Type': 'application/x-viewer-data',
            'Content-Length': '28',
            'Accept-Ranges': 'bytes',
            'Content-Disposition': 'inline'
          }
        });
      }
      return originalFetch(url);
    });

    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/studocu/stream?id=testdoc12345678&file=BaoCaoTotNghiep.pdf'
    });

    expect(res.statusCode).toBe(200);

    // CRITICAL LOCKDOWN ASSERTIONS:
    // 1. Content-Type must be overridden from application/x-viewer-data to application/pdf
    expect(res.headers['content-type']).toBe('application/pdf');

    // 2. Content-Disposition must strictly be 'inline' (never 'attachment' and never containing 'filename=')
    expect(res.headers['content-disposition']).toBe('inline');
    expect(res.headers['content-disposition']).not.toContain('attachment');
    expect(res.headers['content-disposition']).not.toContain('filename=');

    // 3. Byte range support & no-store CDN cache protection
    expect(res.headers['accept-ranges']).toBe('bytes');
    expect(res.headers['cache-control']).toContain('no-store');
    expect(res.headers['cdn-cache-control']).toBe('no-store');
  });

  it('serves markdown files with text/plain and pure inline disposition', async () => {
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes('/api/document-stream')) {
        return new Response('# Markdown Document Content', {
          status: 200,
          headers: {
            'Content-Type': 'text/plain',
            'Accept-Ranges': 'bytes'
          }
        });
      }
      return originalFetch(url);
    });

    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/studocu/stream?id=testdoc12345678&file=Readme.md'
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
    expect(res.headers['content-disposition']).toBe('inline');
    expect(res.headers['content-disposition']).not.toContain('filename=');
  });

  it('handles trash restore POST with empty body, json body, and wildcard params', async () => {
    global.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.includes('/api/trash/restore/')) {
        return new Response(JSON.stringify({ success: true, action: 'restored' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      return originalFetch(url, init);
    });

    // 1. Send POST with wildcard URL param
    const res1 = await app.inject({
      method: 'POST',
      url: '/api/v1/studocu/trash/restore/testdoc.pdf'
    });
    expect(res1.statusCode).toBe(200);
    expect(JSON.parse(res1.body).success).toBe(true);

    // 2. Send POST with JSON body
    const res2 = await app.inject({
      method: 'POST',
      url: '/api/v1/studocu/trash/restore',
      headers: { 'Content-Type': 'application/json' },
      payload: { filename: 'testdoc.pdf' }
    });
    expect(res2.statusCode).toBe(200);
    expect(JSON.parse(res2.body).success).toBe(true);
  });

  it('enforces attachment Content-Disposition on file download route', async () => {
    global.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.includes('/downloads/')) {
        return new Response(Buffer.from('%PDF-1.4 dummy pdf'), {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Length': '19'
          }
        });
      }
      return originalFetch(url, init);
    });

    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/studocu/download/testdoc.pdf'
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-disposition']).toContain('attachment');
    expect(res.headers['content-disposition']).toContain('filename="testdoc.pdf"');
    expect(res.headers['cache-control']).toContain('no-store');
    expect(res.headers['cdn-cache-control']).toBe('no-store');
  });

  it('performs fast cache hit pre-check for document ID before calling engine', async () => {
    global.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.includes('/api/files')) {
        return new Response(JSON.stringify([
          {
            id: 'doc123456',
            name: 'GiaoTrinhKinhTeViMo.pdf',
            title: 'Giáo Trình Kinh Tế Vi Mô',
            url: 'https://www.studocu.com/vn/document/truong-dai-hoc-kinh-te/kinh-te-vi-mo/88997766',
            pages: 45,
            size_mb: 3.5,
            view_url: '/pdfjs/web/viewer.html?file=%2Fapi%2Fdocument-stream%3Fid%3Ddoc123456',
            stream_url: '/api/document-stream?id=doc123456',
            viewer_url: '/pdfjs/web/viewer.html?file=%2Fapi%2Fdocument-stream%3Fid%3Ddoc123456'
          }
        ]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      return originalFetch(url, init);
    });

    // 1. Cache hit request
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/studocu/download',
      headers: { 'Content-Type': 'application/json' },
      payload: {
        url: 'https://www.studocu.com/vn/document/truong-dai-hoc-kinh-te/kinh-te-vi-mo/88997766'
      }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.success).toBe(true);
    expect(body.from_cache).toBe(true);
    expect(body.status).toBe('completed');
    expect(body.job_id).toBe('cached_doc123456');
    expect(body.result.title).toBe('Giáo Trình Kinh Tế Vi Mô');
    expect(body.result.pdf).toBeDefined();

    // 2. Query status for cached job ID
    const statusRes = await app.inject({
      method: 'GET',
      url: `/api/v1/studocu/status/${body.job_id}`
    });
    expect(statusRes.statusCode).toBe(200);
    const statusBody = JSON.parse(statusRes.body);
    expect(statusBody.status).toBe('completed');
    expect(statusBody.from_cache).toBe(true);
    expect(statusBody.progress.percent).toBe(100);
    expect(statusBody.progress.total_pages).toBe(45);
    expect(statusBody.result).toBeDefined();
    expect(statusBody.result.title).toBe('Giáo Trình Kinh Tế Vi Mô');

    // 3. Substring document ID must NOT match (e.g. 8899 should NOT match 88997766)
    const missRes = await app.inject({
      method: 'POST',
      url: '/api/v1/studocu/download',
      headers: { 'Content-Type': 'application/json' },
      payload: {
        url: 'https://www.studocu.com/vn/document/truong-dai-hoc-kinh-te/kinh-te-vi-mo/8899'
      }
    });
    // Should forward to engine (which mocks 200 or 502 depending on engine mock)
    // Most importantly, should NOT return from_cache: true
    const missBody = JSON.parse(missRes.body);
    expect(missBody.from_cache).toBeUndefined();
  });

  it('strips tracking/session params (?sid=, zarsrc, utm_*) before forwarding Studocu document URLs and rejects invalid/course URLs', async () => {
    let forwardedUrl = '';
    global.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.includes('/api/files')) {
        return new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.includes('/api/download')) {
        const parsedBody = JSON.parse(String(init?.body || '{}'));
        forwardedUrl = parsedBody.url;
        return new Response(JSON.stringify({ job_id: 'clean123' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      return originalFetch(url, init);
    });

    const dirtyRes = await app.inject({
      method: 'POST',
      url: '/api/v1/studocu/download',
      headers: { 'Content-Type': 'application/json' },
      payload: {
        url: 'https://www.studocu.vn/vn/document/truong-dai-hoc-kinh-te-thanh-pho-ho-chi-minh/nguyen-ly-ke-toan/de-kiem-tra-cuoi-hoc-ky-i-mon-hoa-hoc-12-ma-de-0302/181533564?sid=de31d9a3-0500-437b-903b-7eb8fc342c6a1797383580&zarsrc=30&utm_source=zalo&utm_medium=zalo&utm_campaign=zalo'
      }
    });
    expect(dirtyRes.statusCode).toBe(200);
    expect(forwardedUrl).toBe('https://www.studocu.vn/vn/document/truong-dai-hoc-kinh-te-thanh-pho-ho-chi-minh/nguyen-ly-ke-toan/de-kiem-tra-cuoi-hoc-ky-i-mon-hoa-hoc-12-ma-de-0302/181533564');

    // Boundary / malformed checks: empty URL & course URL
    const emptyRes = await app.inject({
      method: 'POST',
      url: '/api/v1/studocu/download',
      headers: { 'Content-Type': 'application/json' },
      payload: { url: '   ' }
    });
    expect(emptyRes.statusCode).toBe(400);

    const courseRes = await app.inject({
      method: 'POST',
      url: '/api/v1/studocu/download',
      headers: { 'Content-Type': 'application/json' },
      payload: { url: 'https://www.studocu.vn/vn/course/nguyen-ly-ke-toan/12345' }
    });
    expect(courseRes.statusCode).toBe(400);
  });

  it('serves local PDFs directly from disk with Range 206, 416, and hardened headers', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studocu-direct-'));
    const sampleName = 'DirectDiskDoc - 999888777.pdf';
    const sampleBytes = Buffer.from('%PDF-1.7\n0123456789abcdefghijklmnopqrstuvwxyz');
    fs.writeFileSync(path.join(tmpDir, sampleName), sampleBytes);
    const prevEnv = process.env.STUDOCU_DOWNLOADS_DIR;
    process.env.STUDOCU_DOWNLOADS_DIR = tmpDir;

    try {
      // 1. Full direct-disk download
      const dlFull = await app.inject({
        method: 'GET',
        url: `/api/v1/studocu/download/${encodeURIComponent(sampleName)}`
      });
      expect(dlFull.statusCode).toBe(200);
      expect(dlFull.headers['x-studocu-serve']).toBe('direct-disk');
      expect(dlFull.headers['content-type']).toBe('application/pdf');
      expect(dlFull.headers['content-disposition']).toContain('attachment');
      expect(dlFull.headers['cache-control']).toContain('no-store');
      expect(dlFull.headers['cdn-cache-control']).toBe('no-store');
      expect(dlFull.rawPayload.equals(sampleBytes)).toBe(true);

      // 2. Partial Range 206 on /stream (strictly inline without filename=)
      const streamRange = await app.inject({
        method: 'GET',
        url: `/api/v1/studocu/stream?file=${encodeURIComponent(sampleName)}`,
        headers: { Range: 'bytes=0-9' }
      });
      expect(streamRange.statusCode).toBe(206);
      expect(streamRange.headers['x-studocu-serve']).toBe('direct-disk');
      expect(streamRange.headers['content-disposition']).toBe('inline');
      expect(streamRange.headers['content-range']).toBe(`bytes 0-9/${sampleBytes.length}`);
      expect(streamRange.rawPayload.toString('utf8')).toBe(sampleBytes.subarray(0, 10).toString('utf8'));

      // 3. Out-of-range returns 416
      const badRange = await app.inject({
        method: 'GET',
        url: `/api/v1/studocu/download/${encodeURIComponent(sampleName)}`,
        headers: { Range: 'bytes=9999-10000' }
      });
      expect(badRange.statusCode).toBe(416);
      expect(badRange.headers['content-range']).toBe(`bytes */${sampleBytes.length}`);
    } finally {
      if (prevEnv === undefined) delete process.env.STUDOCU_DOWNLOADS_DIR;
      else process.env.STUDOCU_DOWNLOADS_DIR = prevEnv;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects path traversal and hidden dotfiles on stream and download routes', async () => {
    const r1 = await app.inject({ method: 'GET', url: '/api/v1/studocu/download/..%2F.env' });
    expect(r1.statusCode).toBe(400);

    const r2 = await app.inject({ method: 'GET', url: '/api/v1/studocu/download/.metadata.json' });
    expect(r2.statusCode).toBe(400);

    const r3 = await app.inject({ method: 'GET', url: '/api/v1/studocu/stream?file=..%2Fsecret.pdf' });
    expect(r3.statusCode).toBe(400);
  });

  it('exposes /api/v1/studocu/metrics and SSE /api/v1/studocu/events for cached jobs', async () => {
    global.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.includes('/api/metrics')) {
        return new Response(JSON.stringify({
          active_jobs: 1,
          queued_jobs: 0,
          max_concurrent: 3,
          max_active_per_client: 2,
          browser: { cdp_ready: true, browser_rss_mb: 185.4 }
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return originalFetch(url, init);
    });

    const metricsRes = await app.inject({ method: 'GET', url: '/api/v1/studocu/metrics' });
    expect(metricsRes.statusCode).toBe(200);
    const metricsJson = JSON.parse(metricsRes.body);
    expect(metricsJson.active_jobs).toBe(1);
    expect(metricsJson.browser.cdp_ready).toBe(true);
    expect(metricsJson.gateway).toBeDefined();
    expect(metricsJson.gateway.files_cache_ttl_ms).toBe(3000);

    const sseRes = await app.inject({ method: 'GET', url: '/api/v1/studocu/events/cached_doc123456' });
    expect(sseRes.statusCode).toBe(200);
    expect(sseRes.headers['content-type']).toContain('text/event-stream');
    expect(sseRes.body).toContain('data: ');
    expect(sseRes.body).toContain('"status":"completed"');
  });
});
