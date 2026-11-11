import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function PublicPage({
  eyebrow,
  title,
  highlight,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-[70vh] overflow-x-clip bg-background px-5 pb-24 pt-32 text-foreground sm:px-8 sm:pt-40 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="max-w-4xl border-b border-border/70 pb-10 sm:pb-14">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[.22em] text-primary">{eyebrow}</p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-.045em] sm:text-6xl lg:text-7xl">
            {title}{highlight && <> <span className="font-serif-elegant font-normal italic text-primary">{highlight}</span></>}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{intro}</p>
        </header>
        <div className="pt-10 sm:pt-14">{children}</div>
      </div>
    </main>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="group inline-flex min-h-11 items-center gap-2 border-b border-primary/60 pb-1 text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
    {children}<ArrowUpRight aria-hidden="true" size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
  </Link>;
}
