"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { portfolioData } from "@/data/portfolio";
import { motionTokens } from "@/lib/motion-tokens";

const articles = portfolioData.blogs.slice(0, 5);

export default function ImpactSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = Boolean(useReducedMotion());
  const activeArticle = articles[activeIndex];

  if (!activeArticle) return null;

  return (
    <section className="relative w-full overflow-hidden bg-background px-5 py-20 text-foreground sm:px-8 sm:py-28 lg:px-12" aria-labelledby="journal-heading">
      <div className="mx-auto max-w-7xl">
        <header className="mb-12 max-w-3xl sm:mb-16">
          <p className="mb-5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">Le journal PeggTech</p>
          <h2 id="journal-heading" className="text-balance text-4xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Des idées numériques.<br /><span className="font-serif-elegant font-normal italic text-primary">En mouvement.</span>
          </h2>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">Des repères concrets sur la conception, le logiciel, l’IA et les systèmes qui font avancer un produit.</p>
        </header>

        <div className="grid border-y border-border/80 lg:grid-cols-[1.1fr_.9fr]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={activeArticle.id}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, ease: motionTokens.easing.enter }}
              aria-live="polite" className="grid content-start border-b border-border/80 py-6 sm:py-8 lg:border-b-0 lg:border-r lg:pr-9"
            >
              <Link href={`/blog/${activeArticle.slug}`} className="group relative block aspect-[1.55] overflow-hidden bg-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={`Lire l’article : ${activeArticle.title}`}>
                <Image src={activeArticle.image} alt="" fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white">PeggTech <span className="mx-2 text-primary">/</span> {String(activeIndex + 1).padStart(2, "0")}</span>
                <ArrowUpRight aria-hidden="true" className="absolute right-4 top-4 h-5 w-5 text-white opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </Link>
              <div className="pt-6 sm:pt-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">{activeArticle.category.replaceAll("-", " ")} <span className="px-2 text-muted-foreground/50">·</span> {activeArticle.readTime}</p>
                <h3 className="mt-3 max-w-2xl text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-3xl">{activeArticle.title}</h3>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{activeArticle.excerpt}</p>
                <Link href={`/blog/${activeArticle.slug}`} className="mt-5 inline-flex items-center gap-2 border-b border-primary/60 pb-1.5 text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  Lire l’article <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary" />
                </Link>
              </div>
            </motion.article>
          </AnimatePresence>

          <nav aria-label="Choisir un article" className="flex flex-col lg:pl-9">
            <p className="py-5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Notes & analyses <span className="ml-2 text-primary">{String(articles.length).padStart(2, "0")}</span></p>
            <ol className="border-t border-border/70">
              {articles.map((article, index) => {
                const selected = activeIndex === index;
                return (
                  <li key={article.id} className="border-b border-border/70">
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveIndex(index)}
                      className="group relative flex min-h-[82px] w-full items-center gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span className={`font-mono text-xs tabular-nums transition-colors ${selected ? "text-primary" : "text-muted-foreground/60"}`}>{String(index + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm font-semibold leading-5 transition-colors sm:text-base ${selected ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>{article.title}</span>
                        <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/60">{article.category.replaceAll("-", " ")}</span>
                      </span>
                      <ArrowUpRight aria-hidden="true" className={`h-4 w-4 shrink-0 transition-all ${selected ? "-translate-y-0.5 translate-x-0.5 text-primary" : "text-muted-foreground/40 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"}`} />
                      <span aria-hidden="true" className={`absolute bottom-0 left-0 h-px origin-left bg-primary transition-transform duration-300 ${selected ? "w-full scale-x-100" : "w-full scale-x-0 group-hover:scale-x-100"}`} />
                    </button>
                  </li>
                );
              })}
            </ol>
            <Link href="/blog" className="mt-auto inline-flex min-h-14 items-center gap-2 pt-5 text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              Parcourir le journal <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary" />
            </Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
