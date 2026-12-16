import Image from 'next/image';
import type { ArticleMeta } from '@/lib/content';
import { spectrumColor } from '@/lib/hawkins';
import Emblem from './Emblem';

type ThumbArticle = Pick<ArticleMeta, 'slug' | 'type' | 'spectrum' | 'thumb'>;

/**
 * An article's picture: the image Wikipedia shows for the topic, or, when Wikipedia has no free
 * image, the generated emblem. Portraits are framed from the top so faces are not cut off.
 */
export default function Thumb({
  article,
  sizes,
  className = '',
  priority = false,
  alt = '',
  natural = false,
}: {
  article: ThumbArticle;
  sizes: string;
  className?: string;
  priority?: boolean;
  alt?: string;
  /** Show the whole picture at its own shape, as large as its container allows. */
  natural?: boolean;
}) {
  const t = article.thumb;
  if (!t) {
    return <Emblem slug={article.slug} type={article.type} color={spectrumColor(article.spectrum)} className={`h-full w-full ${className}`} />;
  }
  const portrait = t.height > t.width * 1.05;
  if (natural) {
    return <Image src={t.src} alt={alt} width={t.width} height={t.height} sizes={sizes} priority={priority} className={`h-auto max-h-full w-auto max-w-full ${className}`} />;
  }
  return (
    <Image
      src={t.src}
      alt={alt}
      width={t.width}
      height={t.height}
      sizes={sizes}
      priority={priority}
      className={`h-full w-full object-cover ${className}`}
      style={{ objectPosition: portrait ? '50% 20%' : '50% 50%' }}
    />
  );
}
