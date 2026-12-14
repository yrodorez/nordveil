import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { findProduct } from '../data/products';

const KEY = 'nordveil-cart-v1';
const CartCtx = createContext(null);

const keyOf = (i) => `${i.id}__${i.size}`;

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((i) => findProduct(i.id)) : [];
  } catch {
    return [];
  }
}

function reducer(items, a) {
  switch (a.type) {
    case 'add': {
      const k = keyOf(a.item);
      const ex = items.find((i) => keyOf(i) === k);
      if (ex) return items.map((i) => (keyOf(i) === k ? { ...i, qty: Math.min(i.qty + (a.item.qty || 1), 9) } : i));
      return [...items, { id: a.item.id, size: a.item.size, qty: a.item.qty || 1 }];
    }
    case 'qty':
      return items
        .map((i) => (keyOf(i) === a.key ? { ...i, qty: Math.max(0, Math.min(9, a.qty)) } : i))
        .filter((i) => i.qty > 0);
    case 'size': {
      const cur = items.find((i) => keyOf(i) === a.key);
      if (!cur) return items;
      const rest = items.filter((i) => keyOf(i) !== a.key);
      const moved = { ...cur, size: a.size };
      const same = rest.find((i) => keyOf(i) === keyOf(moved));
      if (same) return rest.map((i) => (i === same ? { ...i, qty: Math.min(9, i.qty + cur.qty) } : i));
      // сохраняем позицию в списке
      const idx = items.indexOf(cur);
      const out = [...rest];
      out.splice(idx, 0, moved);
      return out;
    }
    case 'remove':
      return items.filter((i) => keyOf(i) !== a.key);
    case 'clear':
      return [];
    default:
      return items;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, null, load);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const lines = items.map((i) => ({ ...i, key: keyOf(i), product: findProduct(i.id) }));
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const total = lines.reduce((s, l) => s + l.qty * l.product.price, 0);
    return {
      lines,
      count,
      total,
      open,
      bump,
      setOpen,
      add: (item) => {
        dispatch({ type: 'add', item });
        setBump((b) => b + 1);
      },
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      setSize: (key, size) => dispatch({ type: 'size', key, size }),
      remove: (key) => dispatch({ type: 'remove', key }),
      clear: () => dispatch({ type: 'clear' }),
    };
  }, [items, open, bump]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
