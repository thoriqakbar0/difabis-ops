// Three cashier-screen directions, switchable via ?variant=, on /prototype/cashier.
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import {
  PrototypeSwitcher,
  type PrototypeVariant,
} from "@/components/prototype-switcher";

const VARIANTS: readonly PrototypeVariant[] = [
  { key: "A", name: "Etalase cepat" },
  { key: "B", name: "Meja komando" },
  { key: "C", name: "Alur terpandu" },
];

const PRODUCTS: readonly Product[] = [
  {
    id: "kopi-susu",
    name: "Kopi Susu",
    sku: "KS-001",
    price: 18_000,
    stock: 24,
    category: "Minuman",
    mark: "KS",
  },
  {
    id: "americano",
    name: "Americano",
    sku: "AM-002",
    price: 15_000,
    stock: 16,
    category: "Minuman",
    mark: "AM",
  },
  {
    id: "teh-leci",
    name: "Teh Leci",
    sku: "TL-003",
    price: 14_000,
    stock: 8,
    category: "Minuman",
    mark: "TL",
  },
  {
    id: "air-mineral",
    name: "Air Mineral",
    sku: "AR-004",
    price: 6_000,
    stock: 38,
    category: "Minuman",
    mark: "AR",
  },
  {
    id: "roti-cokelat",
    name: "Roti Cokelat",
    sku: "RC-011",
    price: 12_000,
    stock: 11,
    category: "Makanan",
    mark: "RC",
  },
  {
    id: "croissant",
    name: "Croissant",
    sku: "CR-012",
    price: 17_000,
    stock: 5,
    category: "Makanan",
    mark: "CR",
  },
  {
    id: "nasi-ayam",
    name: "Nasi Ayam",
    sku: "NA-013",
    price: 28_000,
    stock: 7,
    category: "Makanan",
    mark: "NA",
  },
  {
    id: "kentang",
    name: "Kentang Goreng",
    sku: "KG-014",
    price: 19_000,
    stock: 9,
    category: "Makanan",
    mark: "KG",
  },
];

type Product = Readonly<{
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category: string;
  mark: string;
}>;
type Cart = Readonly<Record<string, number>>;

function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function usePrototypeCart() {
  const [cart, setCart] = useState<Cart>({
    "kopi-susu": 2,
    "roti-cokelat": 1,
  });

  const lines = useMemo(
    () =>
      PRODUCTS.flatMap((product) => {
        const quantity = cart[product.id] ?? 0;
        return quantity > 0 ? [{ product, quantity }] : [];
      }),
    [cart],
  );
  const total = lines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  );
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  function change(product: Product, amount: number) {
    setCart((current) => {
      const quantity = Math.max(0, (current[product.id] ?? 0) + amount);
      const next = { ...current, [product.id]: quantity };
      if (quantity === 0) {
        delete next[product.id];
      }
      return next;
    });
  }

  function clear() {
    setCart({});
  }

  return { cart, lines, total, itemCount, change, clear };
}

/** Touch-first product wall with a permanently visible cart. */
export function VariantA() {
  const { cart, lines, total, itemCount, change, clear } = usePrototypeCart();
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const products = PRODUCTS.filter(
    (product) =>
      (category === "Semua" || product.category === category) &&
      product.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="cashier-prototype variant-a">
      <header className="a-header">
        <div>
          <span className="a-brand">Kastuli</span>
          <span className="a-store">Toko Pagi · Kasir 01</span>
        </div>
        <div className="a-shift">
          <span>Shift pagi</span>
          <strong>14.32</strong>
          <button type="button">TA</button>
        </div>
      </header>

      <main className="a-layout">
        <section className="a-catalog" aria-label="Pilih produk">
          <div className="a-search-row">
            <label>
              <span className="sr-only">Cari produk</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama atau pindai SKU…"
              />
            </label>
            <button type="button" className="a-scan">
              Pindai
            </button>
          </div>
          <fieldset className="a-categories">
            <legend className="sr-only">Kategori produk</legend>
            {["Semua", "Minuman", "Makanan"].map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </fieldset>
          <div className="a-product-grid">
            {products.map((product, index) => (
              <button
                type="button"
                className="a-product"
                key={product.id}
                onClick={() => change(product, 1)}
              >
                <span className={`a-product-art art-${(index % 4) + 1}`}>
                  {product.mark}
                  <small>{product.stock} tersisa</small>
                </span>
                <span className="a-product-copy">
                  <strong>{product.name}</strong>
                  <span>{rupiah(product.price)}</span>
                </span>
                {(cart[product.id] ?? 0) > 0 ? (
                  <span className="a-quantity">{cart[product.id]}</span>
                ) : null}
              </button>
            ))}
          </div>
        </section>

        <aside className="a-cart" aria-label="Pesanan saat ini">
          <div className="a-cart-heading">
            <div>
              <p>Pesanan #1042</p>
              <span>{itemCount} barang</span>
            </div>
            <button type="button" onClick={clear}>
              Kosongkan
            </button>
          </div>
          <div className="a-lines">
            {lines.map(({ product, quantity }) => (
              <article className="a-line" key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <span>{rupiah(product.price)}</span>
                </div>
                <div className="a-stepper">
                  <button
                    type="button"
                    onClick={() => change(product, -1)}
                    aria-label={`Kurangi ${product.name}`}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => change(product, 1)}
                    aria-label={`Tambah ${product.name}`}
                  >
                    +
                  </button>
                </div>
                <b>{rupiah(product.price * quantity)}</b>
              </article>
            ))}
          </div>
          <div className="a-summary">
            <p>
              <span>Subtotal</span>
              <span>{rupiah(total)}</span>
            </p>
            <p>
              <span>Diskon</span>
              <span>—</span>
            </p>
            <div>
              <span>Total</span>
              <strong aria-live="polite">{rupiah(total)}</strong>
            </div>
            <button type="button" className="a-pay" disabled={itemCount === 0}>
              Bayar sekarang
              <span>→</span>
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}

/** Keyboard-and-barcode-first ledger for experienced cashiers. */
export function VariantB() {
  const { lines, total, itemCount, change, clear } = usePrototypeCart();
  const [query, setQuery] = useState("");
  const matches = PRODUCTS.filter((product) =>
    `${product.name} ${product.sku}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  ).slice(0, 4);

  return (
    <div className="cashier-prototype variant-b">
      <header className="b-header">
        <div>
          <b>KASTULI / POS</b>
          <span>Cabang Toko Pagi</span>
        </div>
        <div>
          <span>Koneksi stabil</span>
          <span>TA · 14:32</span>
        </div>
      </header>

      <main className="b-shell">
        <section className="b-workspace">
          <div className="b-command">
            <span className="b-prompt">›</span>
            <label>
              <span className="sr-only">Masukkan produk</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ketik nama, SKU, atau pindai barcode"
              />
            </label>
            <kbd>F2 CARI</kbd>
            <kbd>F4 TAHAN</kbd>
          </div>

          {query ? (
            <section className="b-results" aria-label="Hasil pencarian">
              {matches.map((product, index) => (
                <button
                  type="button"
                  key={product.id}
                  onClick={() => {
                    change(product, 1);
                    setQuery("");
                  }}
                >
                  <span>{index + 1}</span>
                  <b>{product.name}</b>
                  <small>{product.sku}</small>
                  <em>stok {product.stock}</em>
                  <strong>{rupiah(product.price)}</strong>
                </button>
              ))}
            </section>
          ) : null}

          <div className="b-ledger-head">
            <div>
              <span>Transaksi aktif</span>
              <b>#1042</b>
            </div>
            <button type="button" onClick={clear}>
              Ctrl+Del · Kosongkan
            </button>
          </div>
          <div className="b-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Produk</th>
                  <th>SKU</th>
                  <th>Harga</th>
                  <th>Jumlah</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {lines.map(({ product, quantity }, index) => (
                  <tr key={product.id}>
                    <td>{String(index + 1).padStart(2, "0")}</td>
                    <td>
                      <b>{product.name}</b>
                    </td>
                    <td>{product.sku}</td>
                    <td>{rupiah(product.price)}</td>
                    <td>
                      <span className="b-qty">
                        <button
                          type="button"
                          onClick={() => change(product, -1)}
                          aria-label={`Kurangi ${product.name}`}
                        >
                          −
                        </button>
                        <b>{quantity}</b>
                        <button
                          type="button"
                          onClick={() => change(product, 1)}
                          aria-label={`Tambah ${product.name}`}
                        >
                          +
                        </button>
                      </span>
                    </td>
                    <td>
                      <b>{rupiah(product.price * quantity)}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="b-shortcuts">
            {PRODUCTS.slice(0, 5).map((product, index) => (
              <button
                type="button"
                key={product.id}
                onClick={() => change(product, 1)}
              >
                <span>Alt+{index + 1}</span>
                <b>{product.name}</b>
                <strong>{rupiah(product.price)}</strong>
              </button>
            ))}
          </div>
        </section>

        <aside className="b-tender">
          <p className="b-kicker">TOTAL / {itemCount} BARANG</p>
          <strong className="b-total" aria-live="polite">
            {rupiah(total)}
          </strong>
          <div className="b-payment-grid">
            <button type="button">
              <span>F8</span>
              <b>Tunai</b>
            </button>
            <button type="button">
              <span>F9</span>
              <b>QRIS</b>
            </button>
            <button type="button">
              <span>F10</span>
              <b>Kartu</b>
            </button>
          </div>
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{rupiah(total)}</dd>
            </div>
            <div>
              <dt>Pajak</dt>
              <dd>Termasuk</dd>
            </div>
            <div>
              <dt>Kembalian</dt>
              <dd>—</dd>
            </div>
          </dl>
          <button
            type="button"
            className="b-complete"
            disabled={itemCount === 0}
          >
            <span>ENTER</span>
            Selesaikan pembayaran
          </button>
          <p className="b-help">Esc batal · F6 diskon · F7 catatan</p>
        </aside>
      </main>
    </div>
  );
}

/** Low-training checkout that reveals one decision at a time. */
export function VariantC() {
  const { lines, total, itemCount, change, clear } = usePrototypeCart();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [category, setCategory] = useState("Minuman");
  const products = PRODUCTS.filter((product) => product.category === category);

  return (
    <div className="cashier-prototype variant-c">
      <header className="c-header">
        <div>
          <span className="c-logo">K</span>
          <div>
            <b>Kastuli</b>
            <span>Toko Pagi</span>
          </div>
        </div>
        <button type="button">Bantuan</button>
      </header>

      <ol className="c-progress" aria-label="Langkah transaksi">
        {[
          { n: 1, label: "Pilih barang" },
          { n: 2, label: "Periksa pesanan" },
          { n: 3, label: "Terima pembayaran" },
        ].map((item) => (
          <li
            key={item.n}
            className={step === item.n ? "active" : step > item.n ? "done" : ""}
          >
            <span>{step > item.n ? "✓" : item.n}</span>
            <b>{item.label}</b>
          </li>
        ))}
      </ol>

      <main className="c-stage">
        {step === 1 ? (
          <section className="c-pick">
            <div className="c-stage-title">
              <div>
                <p>Langkah 1</p>
                <h1>Apa yang dibeli?</h1>
              </div>
              <label>
                <span className="sr-only">Cari barang</span>
                <input placeholder="Cari barang…" />
              </label>
            </div>
            <div className="c-category-tabs">
              {["Minuman", "Makanan"].map((item) => (
                <button
                  type="button"
                  key={item}
                  className={category === item ? "active" : ""}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="c-products">
              {products.map((product, index) => (
                <button
                  type="button"
                  key={product.id}
                  onClick={() => change(product, 1)}
                >
                  <span className={`c-mark mark-${index + 1}`}>
                    {product.mark}
                  </span>
                  <span>
                    <b>{product.name}</b>
                    <small>{product.stock} tersedia</small>
                  </span>
                  <strong>{rupiah(product.price)}</strong>
                  <i>+</i>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {step === 2 ? (
          <section className="c-review">
            <p>Langkah 2</p>
            <h1>Periksa pesanan</h1>
            <span>Pastikan jumlah barang sudah benar.</span>
            <div className="c-review-lines">
              {lines.map(({ product, quantity }) => (
                <article key={product.id}>
                  <span className="c-mini-mark">{product.mark}</span>
                  <div>
                    <b>{product.name}</b>
                    <small>{rupiah(product.price)} per barang</small>
                  </div>
                  <div className="c-review-stepper">
                    <button type="button" onClick={() => change(product, -1)}>
                      −
                    </button>
                    <b>{quantity}</b>
                    <button type="button" onClick={() => change(product, 1)}>
                      +
                    </button>
                  </div>
                  <strong>{rupiah(product.price * quantity)}</strong>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {step === 3 ? (
          <section className="c-payment">
            <p>Langkah 3</p>
            <h1>Bagaimana pelanggan membayar?</h1>
            <div className="c-payment-options">
              <button type="button">
                <span>Rp</span>
                <b>Tunai</b>
                <small>Hitung kembalian otomatis</small>
              </button>
              <button type="button">
                <span>QR</span>
                <b>QRIS</b>
                <small>Tampilkan kode pembayaran</small>
              </button>
              <button type="button">
                <span>••••</span>
                <b>Kartu</b>
                <small>Debit atau kredit</small>
              </button>
            </div>
          </section>
        ) : null}
      </main>

      <footer className="c-tray">
        <button
          type="button"
          className="c-basket"
          onClick={() => setStep(2)}
          disabled={itemCount === 0}
        >
          <span>
            <small>Pesanan saat ini</small>
            <b>{itemCount} barang</b>
          </span>
          <strong>{rupiah(total)}</strong>
        </button>
        <div className="c-actions">
          {step > 1 ? (
            <button
              type="button"
              className="c-back"
              onClick={() => setStep(step === 3 ? 2 : 1)}
            >
              Kembali
            </button>
          ) : (
            <button type="button" className="c-back" onClick={clear}>
              Mulai ulang
            </button>
          )}
          <button
            type="button"
            className="c-next"
            disabled={itemCount === 0}
            onClick={() => setStep(step === 1 ? 2 : 3)}
          >
            {step === 1
              ? "Periksa pesanan"
              : step === 2
                ? "Lanjut ke pembayaran"
                : "Selesaikan transaksi"}
          </button>
        </div>
      </footer>
    </div>
  );
}

/** Render the selected throwaway cashier prototype. */
export default function CashierPrototype() {
  const [searchParams] = useSearchParams();
  const requested = searchParams.get("variant")?.toUpperCase();
  const current = VARIANTS.some((variant) => variant.key === requested)
    ? (requested ?? "A")
    : "A";

  useEffect(() => {
    document.documentElement.dataset.prototypeVariant = current;
    window.scrollTo({ top: 0 });
    return () => {
      delete document.documentElement.dataset.prototypeVariant;
    };
  }, [current]);

  return (
    <>
      {current === "A" ? <VariantA /> : null}
      {current === "B" ? <VariantB /> : null}
      {current === "C" ? <VariantC /> : null}
      <PrototypeSwitcher current={current} variants={VARIANTS} />
    </>
  );
}

/** Describe the throwaway cashier prototype in browser metadata. */
export function meta() {
  return [
    { title: "Prototipe kasir — Kastuli" },
    {
      name: "description",
      content: "Tiga arah antarmuka kasir Kastuli untuk dibandingkan.",
    },
  ];
}
