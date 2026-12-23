import { useState, useMemo } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../context/LanguageContext';
import { localizePath, type Locale } from '../context/LanguageContext';
import { SITE_URL } from '../config';
import { CATEGORY_PAGES, availableCategories, categoryBySlug } from '../config/categories';
import { Product } from '../types';
import ProductModal from '../components/ProductModal';
import { ShoppingBag, Heart } from 'lucide-react';
import flyHeartToCart from '../utils/flyHeartToCart';
import { productAlt, productName, productDescription, colorName } from '../utils/productAlt';
import { useStaggerReveal } from '../utils/animations';
import SEO from '../components/SEO';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbJsonLd';

// "all" (the /shop view) + one chip per category; the per-category chips are
// built at render time so empty collections stay unlinked (see visibleChips).
const ALL_CHIP = { slug: 'all', label: 'shop.catAll' };

const badgeKey = (badge: string): string => {
  const map: Record<string, string> = {
    'Bestseller': 'badge.bestseller',
    'Nouveau': 'badge.nouveau',
    'Premium': 'badge.premium',
    'Collection Spéciale': 'badge.collectionSpeciale',
  };
  return map[badge] || badge;
};

export default function ShopPage() {
  const { products, loadingProducts, productsError, refreshProducts } = useApp();
  const { t, locale } = useTranslation();
  const { categorySlug } = useParams();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const gridRef = useStaggerReveal<HTMLDivElement>(0.1);

  // Category comes from the URL: /shop = everything, /shop/:slug = one collection.
  // Unknown slugs fall back to the all-products view instead of a soft 404
  // (the actual redirect happens after all hooks, see the guard below).
  const category = categorySlug ? categoryBySlug(categorySlug) : undefined;
  const dbCategory = category?.dbValue ?? 'all';

  const filtered = useMemo(
    () => products.filter(p => dbCategory === 'all' || p.category === dbCategory),
    [products, dbCategory]
  );

  // Djellaba stays linked even with 0 products (it renders a "coming soon"
  // page); other chips still need at least one product. Order follows
  // CATEGORY_PAGES. While products load, show every chip to avoid a shift.
  const visibleChips = useMemo(() => {
    const available = loadingProducts && products.length === 0
      ? CATEGORY_PAGES
      : availableCategories(products);
    const cats = CATEGORY_PAGES.filter(c =>
      c.slug === 'djellaba' || available.some(a => a.slug === c.slug)
    );
    return [ALL_CHIP, ...cats.map(c => ({ slug: c.slug, label: c.name }))];
  }, [products, loadingProducts]);

  // An empty but valid collection (direct visit / bookmark / old Google index
  // entry) renders the empty state with noindex so Google drops the thin
  // page; it flips back to indexable automatically once a product exists.
  const isEmptyCategory = !!category && !loadingProducts && filtered.length === 0;

  // Djellaba with 0 products renders a friendly "coming soon" page instead
  // of an empty grid. It stays noindexed via isEmptyCategory until a
  // djellaba product exists, then flips back to the normal grid automatically.
  const isDjellabaComingSoon = category?.slug === 'djellaba' && isEmptyCategory;

  // Guard AFTER all hooks: unknown category slugs never render a soft-404 page
  if (categorySlug && !category) {
    return <Navigate to={localizePath('/shop', locale)} replace />;
  }

  // SEO copy: unique per-category title/description/H1, generic on /shop
  // Use slug (stable) for i18n keys, not name (human-readable, may change)
  const catKey = category?.slug ?? '';
  const capKey = catKey.charAt(0).toUpperCase() + catKey.slice(1);
  const pageTitle = category ? t(`seo.cat${catKey.charAt(0).toUpperCase() + catKey.slice(1)}Title`) : t('seo.shopTitle');
  const pageDescription = category ? t(`seo.cat${catKey.charAt(0).toUpperCase() + catKey.slice(1)}Description`) : t('seo.shopDescription');
  const heading = category ? t(`shop.cat${catKey.charAt(0).toUpperCase() + catKey.slice(1)}H1`) : t('shop.ourBoutique');
  const subheading = category ? t(`shop.cat${catKey.charAt(0).toUpperCase() + catKey.slice(1)}Intro`) : t('shop.subtitle');

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: filtered.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: productName(p, locale),
      url: `${SITE_URL}${localizePath(`/product/${p.slug}`, locale)}`,
    })),
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(locale, category);

  return (
    <div className="pt-20 min-h-screen bg-stone-50">
      <SEO title={pageTitle} description={pageDescription} noindex={isEmptyCategory} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(itemListJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      </Helmet>
      {/* Page Header */}
      <div className="bg-stone-800 text-white py-16 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23d97706' fill-opacity='1' fill-rule='evenodd'%3E%3Ccircle cx='40' cy='40' r='2'/%3E%3Ccircle cx='0' cy='0' r='2'/%3E%3Ccircle cx='80' cy='0' r='2'/%3E%3Ccircle cx='0' cy='80' r='2'/%3E%3Ccircle cx='80' cy='80' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center justify-center gap-4 mb-3">
            <div className="h-px w-12 bg-brand" />
            <span className="text-brand text-xs tracking-[0.4em] uppercase" style={{ fontFamily: "'Raleway', sans-serif" }}>{t('shop.collection2025')}</span>
            <div className="h-px w-12 bg-brand" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
            {heading}
          </h1>
          <p className="text-stone-300 text-lg max-w-3xl mx-auto" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            {subheading}
          </p>
        </div>
      </div>

      {/* Category navigation */}
      <div className="bg-white border-b border-stone-200 sticky top-20 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-wrap gap-2">
            {visibleChips.map(chip => {
              const active = chip.slug === 'all' ? !category : category?.slug === chip.slug;
              const to = localizePath(chip.slug === 'all' ? '/shop' : `/shop/${chip.slug}`, locale);
              return (
                <Link
                  key={chip.slug}
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  className={`px-5 py-2 text-xs font-medium tracking-wider uppercase rounded-full transition-all duration-200
                    ${active
                      ? 'bg-stone-800 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  style={{ fontFamily: "'Raleway', sans-serif" }}
                >
                  {chip.slug === 'all' ? t(chip.label) : chip.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {productsError && (
          <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-800 px-5 py-4 rounded-lg" role="alert">
            <span className="text-sm text-center sm:text-left">{t('shop.loadError')}</span>
            <button
              onClick={() => refreshProducts()}
              className="flex-shrink-0 bg-red-700 hover:bg-red-800 text-white text-xs px-5 py-2 rounded tracking-wider uppercase transition-colors"
            >
              {t('shop.retry')}
            </button>
          </div>
        )}
        {isDjellabaComingSoon ? (
          <div className="text-center py-20 max-w-2xl mx-auto" data-testid="djellaba-coming-soon">
            <p className="text-3xl text-stone-800 font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>{t('shop.djellabaSoonTitle')}</p>
            <p className="text-stone-600 text-lg mb-8" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{t('shop.djellabaSoonBody')}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to={localizePath('/shop/caftan', locale)}
                className="px-5 py-2 text-xs font-medium tracking-wider uppercase rounded-full bg-stone-800 text-white hover:bg-brand transition-colors"
                style={{ fontFamily: "'Raleway', sans-serif" }}
              >
                Caftan
              </Link>
              <Link
                to={localizePath('/shop/gandoura', locale)}
                className="px-5 py-2 text-xs font-medium tracking-wider uppercase rounded-full bg-stone-800 text-white hover:bg-brand transition-colors"
                style={{ fontFamily: "'Raleway', sans-serif" }}
              >
                Gandoura
              </Link>
              <Link
                to={localizePath('/contact', locale)}
                className="px-5 py-2 text-xs font-medium tracking-wider uppercase rounded-full border border-stone-300 text-stone-600 hover:bg-stone-100 transition-colors"
                style={{ fontFamily: "'Raleway', sans-serif" }}
              >
                {t('nav.contact')}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-stone-500 text-sm mb-8">{filtered.length} {t('shop.itemsFound')}</p>
            <div key={categorySlug ?? 'all'} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" ref={gridRef}>
              {filtered.map(product => (
                <ProductCard key={product.id} product={product} onOpen={() => setSelectedProduct(product)} t={t} locale={locale} />
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-20 text-stone-400">
                <div className="text-6xl mb-4">/</div>
                <p className="text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>{t('shop.noItems')}</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom SEO content block: keyword-rich copy + internal links for
          indexable category hubs. Renders only when the collection has
          products (empty collections stay noindexed without this block, so
          the djellaba coming-soon page is unaffected until products land). */}
      {(category?.slug === 'gandoura' || category?.slug === 'caftan' || category?.slug === 'djellaba') && filtered.length > 0 && (
        <section className="border-t border-stone-200 bg-white">
          <div className="max-w-4xl mx-auto px-6 py-12">
            <h2 className="text-2xl font-bold text-stone-800 mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
              {t(`shop.cat${capKey}SeoTitle`)}
            </h2>
            <p className="text-stone-600 leading-relaxed" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.05rem' }}>
              {t(`shop.cat${capKey}SeoText1`)}{' '}
              <Link
                to={localizePath(category.slug === 'caftan' ? '/shop/gandoura' : '/shop/caftan', locale)}
                className="text-brand hover:underline"
              >
                {t(`shop.cat${capKey}SeoSibling`)}
              </Link>
              {t(`shop.cat${capKey}SeoText2`)}{' '}
              <Link to={localizePath('/contact', locale)} className="text-brand hover:underline">
                {t('shop.catSeoContactLink')}
              </Link>
              {t(`shop.cat${capKey}SeoText3`)}
            </p>
          </div>
        </section>
      )}

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}

function ProductCard({ product, onOpen, t, locale }: { product: Product; onOpen: () => void; t: (key: string) => string; locale: Locale }) {
  const { addToCart, isInWishlist, toggleWishlist, showToast, formatPrice } = useApp();
  const navigate = useNavigate();

  const outOfStock = product.stock <= 0;
  const productUrl = localizePath(`/product/${product.slug}`, locale);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, product.sizes[0] || 'M', product.colors[0] || 'Default', 1);
  };

  return (
    <div className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer" onClick={() => navigate(productUrl)}>
      <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
        <img
          src={product.image}
          alt={productAlt(product, locale)}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
        />
        {product.badge && product.badge !== 'Promo' && (
          <span className="absolute top-4 left-4 bg-brand text-white text-xs font-semibold px-3 py-1 rounded-full tracking-wider">
            {t(badgeKey(product.badge))}
          </span>
        )}
        {outOfStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-stone-700 text-xs font-bold px-4 py-2 tracking-widest uppercase rounded">
              {locale === 'en' ? 'Out of Stock' : 'Uitverkocht'}
            </span>
          </div>
        )}
        <button
          onClick={e => {
            e.stopPropagation();
            const wasInWishlist = isInWishlist(product.id);
            if (wasInWishlist) {
              toggleWishlist(product.id);
              showToast(t('wishlist.removed'), 'info');
            } else {
              flyHeartToCart(e.currentTarget, () => {
                toggleWishlist(product.id);
                showToast(t('wishlist.added'), 'info');
              });
            }
          }}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-white shadow-sm transition-all z-10"
          aria-label="Toggle wishlist"
        >
          <Heart size={16} className={isInWishlist(product.id) ? 'fill-brand text-brand' : 'text-stone-500'} />
        </button>
        <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-white text-stone-800 text-xs font-semibold px-6 py-3 tracking-widest uppercase hover:bg-brand hover:text-white transition-colors">
            {t('shop.viewDetails')}
          </span>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onOpen(); }}
          className="absolute top-4 left-4 bg-white/80 backdrop-blur text-stone-800 text-[10px] font-semibold px-3 py-1.5 rounded-full tracking-widest uppercase hover:bg-white transition-colors z-10"
        >
          {t('shop.quickView')}
        </button>
        <button
          onClick={handleAddToCart}
          className={`absolute bottom-4 right-4 p-3 rounded-full transition-all duration-300 shadow-lg ${
            outOfStock
              ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
              : 'bg-[#1a1208] hover:bg-brand text-white opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0'
          }`}
          aria-label="Add to cart"
        >
          <ShoppingBag size={20} />
        </button>
      </div>
      <div className="p-5">
        <span className="text-brand text-xs tracking-widest uppercase mb-1 block capitalize" style={{ fontFamily: "'Raleway', sans-serif" }}>
          {product.category}
        </span>
        <h2 className="text-stone-800 font-semibold text-lg mb-1 leading-snug" style={{ fontFamily: "'Playfair Display', serif" }}>
          {productName(product, locale)}
        </h2>
        <p className="text-stone-500 text-xs mb-3 line-clamp-2">{productDescription(product, locale)}</p>

        <div className="flex items-center gap-1 mb-3">
          {product.colors.slice(0, 3).map(c => (
            <span key={c} className="text-xs text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">{colorName(c, locale)}</span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-stone-600 font-medium">{formatPrice(product.price)}</p>
          </div>
          <button
            onClick={e => { e.stopPropagation(); onOpen(); }}
            className="bg-stone-800 hover:bg-brand text-white text-xs px-5 py-2 rounded tracking-wider transition-colors"
          >
            {t('shop.add')}
          </button>
        </div>
      </div>
    </div>
  );
}
