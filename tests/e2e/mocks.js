const appOrigin = 'http://127.0.0.1:4173';

const products = [
  {
    product_id: 1,
    name: 'Test pizza',
    price: 12.5,
    category: 'Pizza',
    description: 'A fixture product for browser tests.',
    image_url: null,
    veg: false,
    glut: false,
    lacto: false,
  },
];

const unconfirmedUser = {
  id: '00000000-0000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'test@example.invalid',
  phone: '',
  app_metadata: {provider: 'email', providers: ['email']},
  user_metadata: {},
  identities: [
    {
      identity_id: '00000000-0000-4000-8000-000000000002',
      id: 'test@example.invalid',
      user_id: '00000000-0000-4000-8000-000000000001',
      identity_data: {email: 'test@example.invalid'},
      provider: 'email',
      last_sign_in_at: null,
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
    },
  ],
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  is_anonymous: false,
};

async function fulfillJson(route, status, body) {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

/**
 * Mocks application API and Supabase Auth traffic and blocks other origins.
 *
 * @param {import('@playwright/test').Page} page - The browser page to isolate.
 * @returns {Promise<void>}
 */
export async function installNetworkMocks(page) {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());

    if (url.origin === appOrigin) {
      if (url.pathname === '/api/v1/products') {
        await fulfillJson(route, 200, products);
      } else if (url.pathname === '/mock-supabase/auth/v1/settings') {
        await fulfillJson(route, 200, {
          disable_signup: false,
          mailer_autoconfirm: false,
          phone_autoconfirm: false,
          external: {},
        });
      } else if (
        url.pathname === '/mock-supabase/auth/v1/signup' &&
        route.request().method() === 'POST'
      ) {
        await fulfillJson(route, 200, unconfirmedUser);
      } else if (
        url.pathname === '/mock-supabase/auth/v1/token' &&
        route.request().method() === 'POST'
      ) {
        await fulfillJson(route, 400, {
          code: 'email_not_confirmed',
          msg: 'Email not confirmed',
        });
      } else if (url.pathname.startsWith('/api/')) {
        await route.abort();
      } else if (url.pathname.startsWith('/mock-supabase/')) {
        await route.abort();
      } else {
        await route.continue();
      }
      return;
    }

    await route.abort();
  });
}
