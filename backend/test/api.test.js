
const request = require('supertest');
const app = require('../src/app');
const fabricator = require('../src/services/fsFabricator');
const config = require('../src/config');

beforeAll(async () => {
  await fabricator.createIfNeeded();
});

test('GET /api/list root', async () => {
  const res = await request(app).get('/api/list?path=/');
  expect(res.statusCode).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
});

test('GET /api/list test_pipeline_results', async () => {
  const res = await request(app).get('/api/list?path=/test_pipeline_results');
  expect(res.statusCode).toBe(200);
  const names = res.body.map(i=>i.name);
  expect(names).toContain('job_12345');
});

test('GET /api/file content', async () => {
  const res = await request(app).get('/api/file?path=/test_pipeline_results/job_12345/integration_test.log');
  expect(res.statusCode).toBe(200);
  expect(res.text).toMatch(/Integration Test/);
});
