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
    longDescription?: string;
    brand?: string;
    model?: string;
    availability: 'en_stock' | 'pocas_unidades' | 'agotado';
    rating?: number;
    reviewCount?: number;
    dimensions?: string;
    weightKg?: number;
    energyClass?: string;
    warrantyYears?: number;
    materials?: string;
    specs?: Array<{ label: string; value: string }>;
  };
  category?: {
    name: string;
    slug: string;
    description?: string;
    imageUrl?: string;
  };
  breadcrumbs?: Array<{ name: string; url: string }>;
  organization?: {
    name: string;
    url: string;
    logo?: string;
    telephone?: string;
    email?: string;
    address?: {
      streetAddress?: string;
      addressLocality?: string;
      addressRegion?: string;
      postalCode?: string;
      addressCountry?: string;
    };
  };
  searchAction?: {
    target: string;
    queryInput: string;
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
  breadcrumbs,
  organization,
  searchAction,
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

    // JSON-LD structured data: Product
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
        description: product.longDescription || product.shortDescription || '',
        brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
        model: product.model,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EUR',
          price: product.price.toFixed(2),
          availability:
            product.availability === 'agotado'
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          seller: {
            '@type': 'Organization',
            name: 'CASAVERA',
            url: 'https://casavera.es',
          },
        },
        ...(product.rating !== undefined && product.reviewCount !== undefined
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: product.rating.toFixed(1),
                reviewCount: product.reviewCount,
                bestRating: '5',
                worstRating: '1',
              },
            }
          : {}),
        ...(product.dimensions ? { dimensions: product.dimensions } : {}),
        ...(product.weightKg !== undefined ? { weight: { '@type': 'QuantitativeValue', value: product.weightKg, unitCode: 'KGM' } } : {}),
        ...(product.energyClass ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'Clase energética', value: product.energyClass }] } : {}),
        ...(product.warrantyYears !== undefined ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'Garantía', value: `${product.warrantyYears} años (legal España)` }] } : {}),
        ...(product.materials ? { material: product.materials } : {}),
        ...(product.specs && product.specs.length > 0 ? {
          additionalProperty: product.specs.map((spec) => ({
            '@type': 'PropertyValue',
            name: spec.label,
            value: spec.value,
          })),
        } : {}),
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

    // JSON-LD structured data: BreadcrumbList
    if (breadcrumbs && breadcrumbs.length > 0) {
      const existing = document.getElementById('seo-breadcrumb-ld');
      if (existing) existing.remove();

      const script = document.createElement('script');
      script.id = 'seo-breadcrumb-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      });
      document.head.appendChild(script);
    }

    // JSON-LD structured data: Organization
    if (organization) {
      const existing = document.getElementById('seo-organization-ld');
      if (existing) existing.remove();

      const script = document.createElement('script');
      script.id = 'seo-organization-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'OnlineStore',
        name: organization.name,
        url: organization.url,
        logo: organization.logo,
        telephone: organization.telephone,
        email: organization.email,
        address: organization.address ? {
          '@type': 'PostalAddress',
          streetAddress: organization.address.streetAddress,
          addressLocality: organization.address.addressLocality,
          addressRegion: organization.address.addressRegion,
          postalCode: organization.address.postalCode,
          addressCountry: organization.address.addressCountry,
        } : undefined,
        currenciesAccepted: 'EUR',
        paymentAccepted: 'Transfer',
        priceRange: '€€',
      });
      document.head.appendChild(script);
    }

    // JSON-LD structured data: WebSite with SearchAction
    if (searchAction) {
      const existing = document.getElementById('seo-website-ld');
      if (existing) existing.remove();

      const script = document.createElement('script');
      script.id = 'seo-website-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'CASAVERA',
        url: 'https://casavera.es',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: searchAction.target,
          },
          'query-input': searchAction.queryInput,
        },
      });
      document.head.appendChild(script);
    }
  }, [title, description, canonical, ogImage, ogType, product, category, breadcrumbs, organization, searchAction]);

  return null;
}
