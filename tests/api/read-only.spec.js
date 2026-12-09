import {expect, test} from '@playwright/test';

test('health endpoint returns an OK status', async ({request}) => {
  const response = await request.get('/api/v1/health');

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body).toEqual({status: 'ok'});
});

test('public products endpoint returns database records', async ({
  request,
}) => {
  const response = await request.get('/api/v1/products');

  expect(response.status()).toBe(200);

  const products = await response.json();
  expect(Array.isArray(products)).toBe(true);

  for (const product of products) {
    expect(product).toEqual(
      expect.objectContaining({
        product_id: expect.any(Number),
        name: expect.any(String),
        price: expect.any(Number),
      }),
    );
  }
});
