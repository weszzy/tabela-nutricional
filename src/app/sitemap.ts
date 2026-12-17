import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-metadata';

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        {
            url: `${SITE_URL}/`,
            changeFrequency: 'monthly',
            priority: 1,
        },
        { url: `${SITE_URL}/como-fazer-tabela-nutricional`, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${SITE_URL}/rotulagem-nutricional-frontal`, changeFrequency: 'monthly', priority: 0.8 },
    ];
}
