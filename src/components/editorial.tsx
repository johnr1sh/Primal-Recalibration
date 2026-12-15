import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

type PageHeroProps = {
  title: ReactNode;
  description: string;
  image?: string;
  imageAlt?: string;
  align?: 'left' | 'center';
};

export function PageHero({
  title,
  description,
  image,
  imageAlt = '',
  align = 'left',
}: PageHeroProps) {
  return (
    <section className={'editorial-hero editorial-hero-' + align}>
      {image && (() => {
        let canOptimise = false;
        try {
          const host = new URL(image).hostname;
          const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
            ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
            : '';
          canOptimise = host === 'theprimalrecalibration.com.au' || (!!supabaseHost && host === supabaseHost);
        } catch {
          canOptimise = false;
        }
        return canOptimise
          ? <Image className="editorial-hero-image" src={image} alt={imageAlt} fill sizes="100vw" priority fetchPriority="high" />
          : <img className="editorial-hero-image" src={image} alt={imageAlt} fetchPriority="high" decoding="async" />;
      })()}
      <div className="editorial-hero-shade" aria-hidden="true" />
      <div className="editorial-hero-inner">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}

type EditorialCTAProps = {
  title: ReactNode;
  description: string;
  href?: string;
  label?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

export function EditorialCTA({
  title,
  description,
  href = '/contact#booking',
  label = 'Start a conversation',
  secondaryHref,
  secondaryLabel = 'Explore coaching',
}: EditorialCTAProps) {
  return (
    <section className="editorial-cta">
      <div className="editorial-cta-inner">
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="editorial-cta-actions">
          <Link className="reference-button reference-button-gold" href={href}>{label} <ArrowUpRight size={17} /></Link>
          {secondaryHref && <Link className="reference-text-link" href={secondaryHref}>{secondaryLabel} <ArrowUpRight size={16} /></Link>}
        </div>
      </div>
    </section>
  );
}

type SectionHeadingProps = {
  title: ReactNode;
  description?: string;
};

export function EditorialSectionHeading({ title, description }: SectionHeadingProps) {
  return (
    <div className="editorial-section-heading">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
