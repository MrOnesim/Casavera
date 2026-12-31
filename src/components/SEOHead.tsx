import { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'product';
  product?: {
    name: string;
    sku: string;
    price: number;
    imageUrl: string;
    shortDescription?: string;
    brand?: string;
    availability: 'en_stock' | 'pocas_unidades' | 'agotado';
  };
  category?: {
    name: string;
    slug: string;
    description?: string;
    imageUrl?: string;
  };
}

export function SEOHead({
  title,
  description,
  canonical,
  ogImage,
  ogType = 'website',
  product,
  category,
}: SEOHeadProps) {
  useEffect(() => {
    // Update document title
    if (title) {
      document.title = title;
    }

    // Update meta description
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && description) {
      descMeta.setAttribute('content', description);
    }

    // Update canonical URL
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink && canonical) {
      canonicalLink.setAttribute('href', canonical);
    }

    // Update Open Graph tags
    const updateOG = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', property);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    if (title) updateOG('og:title', title);
    if (description) updateOG('og:description', description);
    if (ogImage) updateOG('og:image', ogImage);
    updateOG('og:type', ogType);

    // Twitter cards
    const twitterCard = document.querySelector('meta[name="twitter:card"]');
    if (!twitterCard) {
      const tc = document.createElement('meta');
      tc.setAttribute('name', 'twitter:card');
      tc.setAttribute('content', 'summary_large_image');
      document.head.appendChild(tc);
    }
    if (title) {
      let t = document.querySelector('meta[name="twitter:title"]');
      if (!t) {
        t = document.createElement('meta');
        t.setAttribute('name', 'twitter:title');
        document.head.appendChild(t);
      }
      t.setAttribute('content', title);
    }
    if (description) {
      let d = document.querySelector('meta[name="twitter:description"]');
      if (!d) {
        d = document.createElement('meta');
        d.setAttribute('name', 'twitter:description');
        document.head.appendChild(d);
      }
      d.setAttribute('content', description);
    }
    if (ogImage) {
      let i = document.querySelector('meta[name="twitter:image"]');
      if (!i) {
        i = document.createElement('meta');
        i.setAttribute('name', 'twitter:image');
        document.head.appendChild(i);
      }
      i.setAttribute('content', ogImage);
    }

    // JSON-LD structured data
    if (product) {
      const existing = document.getElementById('seo-product-ld');
      if (existing) existing.remove();

      const script = document.createElement('script');
      script.id = 'seo-product-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        sku: product.sku,
        image: product.imageUrl,
        description: product.shortDescription || '',
        brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EUR',
          price: product.price.toFixed(2),
          availability:
            product.availability === 'agotado'
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
      });
      document.head.appendChild(script);
    } else if (category) {
      const existing = document.getElementById('seo-category-ld');
      if (existing) existing.remove();

      const script = document.createElement('script');
      script.id = 'seo-category-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: category.name,
        description: category.description || '',
        url: canonical,
        image: category.imageUrl,
      });
      document.head.appendChild(script);
    }
  }, [title, description, canonical, ogImage, ogType, product, category]);

  return null;
}
