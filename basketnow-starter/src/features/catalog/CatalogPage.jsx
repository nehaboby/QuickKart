import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CategoryBar from "./CategoryBar";
import CatalogToolbar from "./CatalogToolbar";
import ProductGrid, { ProductGridSkeleton } from "./ProductGrid";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import { useDebounce } from "../../hooks/useDebounce";
import { discountPercent } from "../../utils/format";
import { CATEGORIES } from "../../data/products";
import { useShop } from "../../context/ShopContext";
import { friendlyMessage } from "../../api/client";

// Sort helpers use the cheapest variant of each product
const minPrice = (p) => Math.min(...p.variants.map((v) => v.price));
const maxDiscount = (p) => Math.max(...p.variants.map((v) => discountPercent(v.price, v.mrp)));
const inStock = (p) => p.variants.some((v) => v.stock > 0);

const SORTERS = {
  relevance: null,
  priceLow: (a, b) => minPrice(a) - minPrice(b),
  priceHigh: (a, b) => minPrice(b) - minPrice(a),
  discount: (a, b) => maxDiscount(b) - maxDiscount(a),
  rating: (a, b) => b.rating - a.rating,
};

/**
 * Storefront. Search text and category live in the URL (/?q=rice&category=Staples) so they can be shared;
 * sort and in-stock stay local because only this page uses them. The catalogue comes from ShopContext.
 */
function CatalogPage() {
  const { products, isLoading, loadError: error, reloadProducts: onRetry } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchText = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "All";
  const [sortBy, setSortBy] = useState("relevance");
  const [inStockOnly, setInStockOnly] = useState(false);
  const query = useDebounce(searchText.trim().toLowerCase(), 300);

  /** Change one URL parameter and keep the others: setParam("category", "Staples") */
  const setParam = useCallback((key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }, [searchParams, setSearchParams]);

  // useCallback: the SAME function object on every render, so memo(CategoryBar) can skip re-rendering
  const setCategory = useCallback((name) => setParam("category", name === "All" ? "" : name), [setParam]);
  const onClearSearch = useCallback(() => setParam("q", ""), [setParam]);

  // useMemo: filter, count and sort again ONLY when one of these inputs changes - not on every keystroke
  const { categories, visible } = useMemo(() => {
    // 1. Search + stock filter first, so category counts reflect what the user can actually see
    const searched = products
      .filter((p) => !query || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(query))
      .filter((p) => !inStockOnly || inStock(p));

    // 2. Category chips with counts (derived)
    const chips = [
      { name: "All", count: searched.length },
      ...CATEGORIES.map((name) => ({ name, count: searched.filter((p) => p.category === name).length })),
    ];

    // 3. Category filter, then sort a COPY (filter already returns a new array)
    const shown = searched.filter((p) => category === "All" || p.category === category);
    if (SORTERS[sortBy]) shown.sort(SORTERS[sortBy]);
    return { categories: chips, visible: shown };
  }, [products, query, inStockOnly, category, sortBy]);

  if (isLoading) return <ProductGridSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon="📡"
        tone="error"
        title="Could not load products"
        message={friendlyMessage(error)}
        action={error.isRetryable && <Button onClick={onRetry}>Try again</Button>}
      />
    );
  }

  return (
    <section>
      <div className="hero">
        <div className="hero-copy">
          <span className="hero-tag">⚡ 15-minute delivery</span>
          <h1>Groceries at your door, before you blink</h1>
          <p>Free delivery above ₹199 · New users get ₹50 off with <b>WELCOME50</b></p>
          <ul className="hero-perks">
            <li>🥬 Farm fresh</li>
            <li>💸 Best prices</li>
            <li>🛵 Live tracking</li>
          </ul>
        </div>
        <span className="hero-emoji" aria-hidden="true">🛒</span>
      </div>

      <CategoryBar categories={categories} active={category} onChange={setCategory} />

      <CatalogToolbar
        resultCount={visible.length}
        query={searchText.trim()}
        onClearSearch={onClearSearch}
        sortBy={sortBy}
        onSortChange={setSortBy}
        inStockOnly={inStockOnly}
        onInStockChange={setInStockOnly}
      />

      {visible.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No products found"
          message="Try another word, another category, or turn off 'In stock only'."
          action={<Button variant="secondary" onClick={() => { onClearSearch(); setCategory("All"); setInStockOnly(false); }}>Reset filters</Button>}
        />
      ) : (
        <ProductGrid products={visible} />
      )}
    </section>
  );
}

export default CatalogPage;