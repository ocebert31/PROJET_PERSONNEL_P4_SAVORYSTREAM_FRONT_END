import '@testing-library/jest-dom';
import { render, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import App from '../app';
import * as cartService from '../services/api/carts/cartService';
import type { CartPayload } from '../types/cart';

function emptyCart(): CartPayload {
  return {
    id: 'cart-main',
    user_id: null,
    guest_id: 'guest-main',
    items_count: 0,
    total_amount: 0,
    items: [],
  };
}

vi.mock('../services/api/carts/cartService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/api/carts/cartService')>();
  return {
    ...actual,
    fetchCart: vi.fn(),
  };
});

describe('index.tsx - Application Rendering', () => {
  beforeEach(() => {
    vi.mocked(cartService.fetchCart).mockResolvedValue({ cart: emptyCart() });
  });

  it('renders the App component correctly with StrictMode and BrowserRouter', async () => {
    const rootDiv = document.createElement('div');
    rootDiv.setAttribute('id', 'root');
    document.body.appendChild(rootDiv);
    render(
      <StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </StrictMode>,
    );
    await waitFor(() => {
      expect(cartService.fetchCart).toHaveBeenCalled();
    });
    expect(rootDiv).toBeInTheDocument();
    expect(document.querySelector('div#root')).toBeInTheDocument();
  });
});
