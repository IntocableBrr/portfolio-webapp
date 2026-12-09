// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const apiBase = 'https://api.example.test/base/';
const payload = {
  name: 'Test Sender',
  email: 'sender@example.test',
  message: 'This message is for the test.',
};
const fetchMock = vi.fn<typeof fetch>();
let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  fetchMock.mockReset().mockRejectedValue(new Error('Unconfigured test fetch'));
  vi.stubGlobal('fetch', fetchMock);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function renderForm(baseUrl: string | undefined = apiBase) {
  vi.stubEnv('VITE_API_BASE_URL', baseUrl);
  vi.resetModules();
  const { default: ContactForm } = await import('./contact-form');
  await act(async () => root.render(<ContactForm />));
}

function field(name: keyof typeof payload) {
  const element = host.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    `[name="${name}"]`,
  );
  if (!element) throw new Error(`Missing form field ${name}`);
  return element;
}

async function fillForm(values: typeof payload) {
  await act(async () => {
    for (const name of Object.keys(values) as (keyof typeof payload)[]) {
      const element = field(name);
      // Use the native setter so React detects this as a user edit.
      const setter = Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(element),
        'value',
      )?.set;
      if (!setter) throw new Error(`Missing value setter for ${name}`);
      setter.call(element, values[name]);
      element.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
}

async function submit() {
  const form = host.querySelector('form');
  if (!form) throw new Error('Missing contact form');
  await act(async () => {
    // Exercise the form's own validation separately from browser constraints.
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
  });
}

function feedback() {
  return host.querySelector('[role="alert"]')?.textContent;
}

describe('Contact form', () => {
  it.each([
    ['Enter a valid email', { ...payload, email: 'invalid' }],
    [
      'Message must be at least 10 characters',
      { ...payload, message: ' short ' },
    ],
  ] as const)(
    'blocks invalid input and displays %s',
    async (message, values) => {
      await renderForm();
      await fillForm(values);
      await submit();
      expect(host.textContent).toContain(message);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('sends the payload to the configured endpoint and clears the form on success', async () => {
    fetchMock.mockResolvedValue(Response.json({ success: true }));
    await renderForm(apiBase);
    await fillForm(payload);
    await submit();

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      'https://api.example.test/base/api/contact',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    );
    expect(feedback()).toContain('Message sent successfully!');

    const dismiss = host.querySelector<HTMLButtonElement>(
      '[aria-label="Close"]',
    );
    if (!dismiss) throw new Error('Missing alert close button');
    await act(async () => dismiss.click());
    expect(field('name').value).toBe('');
    expect(field('email').value).toBe('');
    expect(field('message').value).toBe('');
  });

  it.each([500, 429])(
    'shows the error alert for API status %i',
    async (status) => {
      fetchMock.mockResolvedValue(
        Response.json(
          { error: 'Request failed', blocked: status === 429 },
          { status },
        ),
      );
      await renderForm();
      await fillForm(payload);
      await submit();
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(feedback()).toContain('Something went wrong');
    },
  );

  it.each(['', '/relative-api', 'https://api.example.test/?query=true'])(
    'does not send a request with an invalid or missing API base (%s)',
    async (baseUrl) => {
      await renderForm(baseUrl);
      await fillForm(payload);
      await submit();
      expect(feedback()).toContain('Something went wrong');
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});
