import { useEffect, useState } from 'react';
import type { BusinessInfo, Lang, Product, SEOMeta } from '../types.ts';

interface SEOOptions {
  lang: Lang;
  pageKey: string;
  seoMetaList: SEOMeta[];
  customTitle?: string;
  customDescription?: string;
  product?: Product | null;
  productRate?: number;
  business?: BusinessInfo;
}

const OG_LOCALES: Record<Lang, string> = {
  mr: 'mr_IN',
  hi: 'hi_IN',
  en: 'en_IN',
};

const PAGE_LABELS: Record<string, Record<Lang, string>> = {
  home: { mr: 'मुख्यपृष्ठ', hi: 'होम', en: 'Home' },
  products: { mr: 'उत्पादने', hi: 'उत्पाद', en: 'Products' },
  rates: { mr: 'आजचे हळद भाव', hi: 'आज के हल्दी भाव', en: "Today's Rates" },
  about: { mr: 'आमच्याबद्दल', hi: 'हमारे बारे में', en: 'About Us' },
  quality: { mr: 'गुणवत्ता व प्रमाणपत्रे', hi: 'गुणवत्ता व प्रमाणपत्र', en: 'Quality & Certifications' },
  gallery: { mr: 'गॅलरी', hi: 'गैलरी', en: 'Gallery' },
  blog: { mr: 'ब्लॉग व अहवाल', hi: 'ब्लॉग व रिपोर्ट', en: 'Blog' },
  contact: { mr: 'संपर्क', hi: 'संपर्क', en: 'Contact' },
  search: { mr: 'शोध', hi: 'खोज', en: 'Search' },
  credits: { mr: 'निर्माता व हस्तांतरण', hi: 'क्रेडिट्स व हैंडओवर', en: 'Credits & Handover' },
  dashboard: { mr: 'ग्राहक डॅशबोर्ड', hi: 'ग्राहक डैशबोर्ड', en: 'Buyer Dashboard' },
  admin: { mr: 'अ‍ॅडमिन पोर्टल', hi: 'एडमिन पोर्टल', en: 'Admin Portal' },
  notfound: { mr: 'पृष्ठ सापडले नाही', hi: 'पृष्ठ नहीं मिला', en: 'Not Found' },
};

interface RemoteSEOResponse {
  page_key?: string;
  lang?: Lang;
  title?: string;
  description?: string;
  keywords?: string;
  h1?: string;
}

export function useSEO({ lang, pageKey, seoMetaList, customTitle, customDescription, product, productRate, business }: SEOOptions) {
  const [remoteSeo, setRemoteSeo] = useState<RemoteSEOResponse | null>(null);
  const productSlug = product?.slug || '';

  // Apply <html lang> immediately when selected language changes
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Dynamically fetch translated title, description, and keywords from PostgreSQL for (pageKey, lang)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setRemoteSeo(null);

    const params = new URLSearchParams({ pageKey, lang });
    if (pageKey === 'products' && productSlug) {
      params.set('productSlug', productSlug);
    }

    fetch(`/api/seo?${params.toString()}`, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: RemoteSEOResponse | null) => {
        if (!cancelled && data && data.lang === lang) {
          setRemoteSeo(data);
        }
      })
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') {
          // Graceful fallback to seoMetaList / defaults when offline
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [lang, pageKey, productSlug, seoMetaList]);

  useEffect(() => {
    document.documentElement.lang = lang;

    const brandName =
      lang === 'mr'
        ? business?.business_name_mr || business?.name || 'माऊली अ‍ॅग्रो'
        : lang === 'hi'
        ? business?.business_name_hi || business?.name || 'माउली एग्रो'
        : business?.business_name_en || business?.name || 'Mauli Agro';

    const match = seoMetaList.find((s) => s.page_key === pageKey && s.lang === lang);
    const defaultTitleByLang: Record<Lang, string> = {
      mr: `${brandName} – घाऊक हळद पुरवठादार व आजचे बाजारभाव | हिंगोली`,
      hi: `${brandName} – थोक हल्दी सप्लायर व आज का मंडी भाव | हिंगोली`,
      en: `${brandName} – Wholesale Turmeric Hingoli, Maharashtra`,
    };
    const defaultDescByLang: Record<Lang, string> = {
      mr: 'शेतातून थेट, रासायनिक-मुक्त हळद (वायगाव, सेलम, राजापुरी, लकडोंग) घाऊक विक्री व वसमत-हिंगोलीचे ताजे हळद भाव.',
      hi: 'खेत से सीधे रसायन-मुक्त हल्दी (वायगांव, सेलम, राजापुरी, लकडोंग) थोक सप्लाई और हिंगोली मंडी के ताजा भाव।',
      en: 'Farm-fresh, chemical-free wholesale turmeric supplier in Hingoli, Maharashtra. Check today’s live turmeric rates & bulk quotes.',
    };
    const defaultKeywordsByLang: Record<Lang, string> = {
      mr: 'हळद घाऊक भाव, आजचा हळद भाव, वसमत हळद मंडी, माऊली अ‍ॅग्रो हिंगोली',
      hi: 'हल्दी थोक भाव, आज का हल्दी भाव, हिंगोली हल्दी मंडी, माउली एग्रो',
      en: 'wholesale turmeric Maharashtra, turmeric rate today, turmeric distributor Hingoli, Mauli Agro',
    };

    const dbTitle = remoteSeo?.title?.trim() || match?.title?.trim() || '';
    const dbDescription = remoteSeo?.description?.trim() || match?.description?.trim() || '';
    const dbKeywords = remoteSeo?.keywords?.trim() || match?.keywords?.trim() || '';

    const preserveCustom = pageKey === 'search' || (pageKey === 'rates' && Boolean(customTitle));
    const title = preserveCustom
      ? customTitle || dbTitle || defaultTitleByLang[lang]
      : dbTitle || customTitle || (lang === 'en' ? business?.default_seo_title : undefined) || defaultTitleByLang[lang];

    const description = preserveCustom
      ? customDescription || dbDescription || defaultDescByLang[lang]
      : dbDescription || customDescription || (lang === 'en' ? business?.default_seo_desc : undefined) || defaultDescByLang[lang];

    const keywords = dbKeywords || defaultKeywordsByLang[lang];

    document.title = title;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('name=')) {
          el.setAttribute('name', selector.match(/name="([^"]+)"/)?.[1] || '');
        } else if (selector.includes('property=')) {
          el.setAttribute('property', selector.match(/property="([^"]+)"/)?.[1] || '');
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    const origin = window.location.origin;
    const cleanPath = window.location.pathname.replace(/^\/(mr|hi|en)(?=\/|$)/, '') || '';
    const canonicalUrl = origin + window.location.pathname;

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[name="keywords"]', 'content', keywords);
    setMeta('meta[property="og:site_name"]', 'content', brandName);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[property="og:locale"]', 'content', OG_LOCALES[lang]);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);

    const noIndexPage = pageKey === 'search' || pageKey === 'dashboard' || pageKey === 'admin';
    setMeta('meta[name="robots"]', 'content', noIndexPage ? 'noindex, follow' : 'index, follow');

    // Keep og:locale:alternate synced for the two non-active languages
    document.querySelectorAll('meta[property="og:locale:alternate"]').forEach((node) => node.remove());
    (['mr', 'hi', 'en'] as Lang[])
      .filter((l) => l !== lang)
      .forEach((altLang) => {
        const meta = document.createElement('meta');
        meta.setAttribute('property', 'og:locale:alternate');
        meta.setAttribute('content', OG_LOCALES[altLang]);
        document.head.appendChild(meta);
      });

    // Dynamic canonical & hreflang alternates
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const hreflangs: Array<[string, string]> = [
      ['mr', `${origin}/mr${cleanPath}`],
      ['hi', `${origin}/hi${cleanPath}`],
      ['en', `${origin}/en${cleanPath}`],
      ['x-default', `${origin}/mr${cleanPath}`],
    ];
    for (const [hl, href] of hreflangs) {
      let alt = document.querySelector(`link[rel="alternate"][hreflang="${hl}"]`) as HTMLLinkElement | null;
      if (!alt) {
        alt = document.createElement('link');
        alt.rel = 'alternate';
        alt.hreflang = hl;
        document.head.appendChild(alt);
      }
      alt.href = href;
    }

    // Keep base WholesaleStore + WebSite SearchAction JSON-LD synced with Global Settings & Language
    if (business) {
      const storeEl = document.getElementById('mauli-schema-org');
      if (storeEl) {
        storeEl.textContent = JSON.stringify([
          {
            '@context': 'https://schema.org',
            '@type': 'WholesaleStore',
            name: brandName,
            alternateName: [business.business_name_mr, business.business_name_hi, business.business_name_en].filter(Boolean),
            description,
            logo: `${origin}${business.logo_url || '/assets/aistudio/17_87aab12c.png'}`,
            founder: {
              '@type': 'Person',
              name:
                lang === 'mr'
                  ? business.owner_name_mr || business.owner
                  : lang === 'hi'
                  ? business.owner_name_hi || business.owner
                  : business.owner_name_en || business.owner,
            },
            telephone: business.phones,
            address: {
              '@type': 'PostalAddress',
              streetAddress:
                lang === 'mr'
                  ? business.address_mr || business.address
                  : lang === 'hi'
                  ? business.address_hi || business.address
                  : business.address_en || business.address,
              addressCountry: 'IN',
            },
            areaServed: 'India',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: brandName,
            inLanguage: lang,
            url: `${origin}/${lang}`,
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: `${origin}/${lang}/search?q={search_term_string}`,
              },
              'query-input': 'required name=search_term_string',
            },
          },
        ]);
      }
    }

    // Product Offer & Breadcrumb JSON-LD
    const ldId = 'mauli-dynamic-jsonld';
    let script = document.getElementById(ldId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const localizedPageLabel = PAGE_LABELS[pageKey]?.[lang] || pageKey;
    const breadcrumbLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: brandName, item: `${origin}/${lang}` },
        { '@type': 'ListItem', position: 2, name: localizedPageLabel, item: canonicalUrl },
      ],
    };

    if (product) {
      let galleryUrls: string[] = [];
      try {
        const parsed = JSON.parse(product.gallery_images_json || '[]');
        if (Array.isArray(parsed)) {
          galleryUrls = parsed
            .map((item) => (typeof item === 'string' ? item : item?.url))
            .filter((u): u is string => typeof u === 'string' && u.length > 0)
            .map((u) => `${origin}${u}`);
        }
      } catch {
        galleryUrls = [];
      }
      const imageList = Array.from(new Set([`${origin}${product.image_url}`, ...galleryUrls]));
      const prodLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        inLanguage: lang,
        name: lang === 'mr' ? product.title_mr : lang === 'hi' ? product.title_hi : product.title_en,
        description: lang === 'mr' ? product.desc_mr : lang === 'hi' ? product.desc_hi : product.desc_en,
        sku: product.product_code || `MA-${product.id}`,
        category: product.category,
        image: imageList,
        brand: { '@type': 'Brand', name: brandName },
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'INR',
          price: productRate ? String(productRate) : '16000',
          availability: product.stock_status === 'Out of Stock' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
        },
      };
      script.textContent = JSON.stringify([breadcrumbLd, prodLd]);
    } else {
      script.textContent = JSON.stringify(breadcrumbLd);
    }
  }, [lang, pageKey, seoMetaList, remoteSeo, customTitle, customDescription, product, productRate, business]);
}
