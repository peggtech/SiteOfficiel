import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site';

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  authors?: string[];
};

export function createPageMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
  authors,
}: PageMetadataOptions): Metadata {
  const url = new URL(path, siteConfig.url).toString();
  const socialMetadata = {
    title: `${title} | PeggTech`,
    description,
    url,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    ...(image ? { images: [image] } : {}),
  };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...socialMetadata,
      type,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && authors ? { authors } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: socialMetadata.title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
