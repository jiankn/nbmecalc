import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Tag, ArrowRight } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { BlogBody } from "@/components/blog-body";
import { AdSlot } from "@/components/ads/ad-slot";
import {
  BLOG_POSTS,
  CATEGORY_LABELS,
  getPost,
  getRelatedPosts,
} from "@/lib/blog/posts";
import {
  getBlogDetailImage,
  getBlogSummaryImage,
} from "@/lib/blog/images";

export function generateStaticParams() {
  return BLOG_POSTS.filter((p) => !p.noindex).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  return {
    title: `${post.title} | NBMEcalc Blog`,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: `https://nbmecalc.com/blog/${post.slug}` },
    // Draft metadata is available during local editorial preview. Production
    // requests for drafts return 404 below, so unfinished claims do not become
    // part of the public site-quality surface.
    robots: post.noindex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title: post.title,
      description: post.description,
      url: `https://nbmecalc.com/blog/${post.slug}`,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.reviewedAt ?? post.updatedAt ?? post.publishedAt,
      authors: [post.author],
      tags: post.tags,
      images: [
        {
          url: getBlogSummaryImage(post.slug),
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  if (post.noindex && process.env.NODE_ENV === "production") notFound();
  const p = post!;
  const related = getRelatedPosts(p.slug, 3);

  return (
    <PageShell>
      {p.noindex && process.env.NODE_ENV !== "production" && (
        <div className="border-b border-amber-200 bg-amber-50">
          <div className="container max-w-4xl py-4 text-sm text-amber-950">
            <strong>Editorial review in progress:</strong> this draft may
            contain outdated score thresholds, assessment-form references, or
            unsupported accuracy claims. It is excluded from search and should
            not be used for exam decisions.
          </div>
        </div>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: p.title,
            description: p.description,
            url: `https://nbmecalc.com/blog/${p.slug}`,
            datePublished: p.publishedAt,
            dateModified: p.reviewedAt ?? p.updatedAt ?? p.publishedAt,
            author: {
              "@type": "Organization",
              name: p.author,
              url: "https://nbmecalc.com/about",
            },
            publisher: {
              "@type": "Organization",
              name: "NBMEcalc",
              url: "https://nbmecalc.com",
            },
            image: `https://nbmecalc.com${getBlogDetailImage(p.slug)}`,
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": `https://nbmecalc.com/blog/${p.slug}`,
            },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://nbmecalc.com",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Blog",
                item: "https://nbmecalc.com/blog",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: p.title,
                item: `https://nbmecalc.com/blog/${p.slug}`,
              },
            ],
          }),
        }}
      />

      <article>
        {/* Header */}
        <section className="bg-mint-50/40 border-b border-gray-200 py-12 lg:py-20">
          <div className="container max-w-3xl">
            <div className="flex items-center gap-3 text-sm font-semibold text-mint-700 mb-4">
              <Link href="/blog" className="hover:underline">
                Blog
              </Link>
              <span className="text-gray-400">/</span>
              <Link
                href={`/blog/category/${p.category}`}
                className="inline-flex items-center gap-1 hover:underline"
              >
                <Tag className="h-3 w-3" />
                {CATEGORY_LABELS[p.category]}
              </Link>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance text-gray-950 mb-4">
              {p.title}
            </h1>
            <p className="text-lg text-gray-700 leading-relaxed max-w-2xl">
              {p.description}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-6 text-sm text-gray-600">
              <Link
                href="/methodology#editorial-standards"
                className="font-semibold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-mint-600"
              >
                {p.author}
              </Link>
              <span>·</span>
              <time dateTime={p.publishedAt}>
                {new Date(p.publishedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {p.readingTime} min read
              </span>
              {p.updatedAt && p.updatedAt !== p.publishedAt && (
                <span className="text-xs text-gray-500">
                  Updated{" "}
                  {new Date(p.updatedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              )}
              {p.reviewedAt && (
                <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-mint-800 ring-1 ring-mint-200">
                  Sources checked{" "}
                  {new Date(p.reviewedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Dedicated article image; list cards and social previews use the
            separately composed summary image. */}
        <section className="bg-white pt-8 lg:pt-12">
          <div className="container max-w-4xl">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-3xl border border-gray-200 shadow-sm bg-mint-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getBlogDetailImage(p.slug)}
                alt={p.title}
                width={1536}
                height={1024}
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
          </div>
        </section>

        {/* Body */}
        <section className="py-12 lg:py-16 bg-white">
          <div className="container max-w-3xl">
            <BlogBody blocks={p.body} />

            {!p.noindex && (
              <AdSlot placement="blog-inline" className="not-prose my-12" />
            )}

            {p.references && p.references.length > 0 && (
              <section className="mt-12 border-t border-gray-200 pt-8">
                <h2 className="text-2xl font-extrabold text-gray-950">
                  Primary references
                </h2>
                <ul className="mt-4 space-y-3 text-sm">
                  {p.references.map((reference) => (
                    <li key={reference.href}>
                      <a
                        href={reference.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-evidence-source="primary"
                        className="font-semibold text-mint-800 underline underline-offset-4"
                      >
                        {reference.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Tags */}
            {p.tags.length > 0 && (
              <div className="mt-12 pt-8 border-t border-gray-200">
                <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                  Tags
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-gray-100 text-gray-700 px-3 py-1 text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="py-12 bg-mint-50/40">
          <div className="container max-w-3xl text-center">
            <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight mb-3">
              {p.cta?.heading ?? "Ready to predict your Step score?"}
            </h2>
            <p className="text-gray-600 mb-6 max-w-xl mx-auto">
              {p.cta?.description ??
                "Free, no signup. Combine compatible practice inputs and read an independent planning range before deciding whether a full report would help."}
            </p>
            <Button size="lg" asChild>
              <Link
                href={p.cta?.href ?? "/#calculator"}
                data-indexing-context="related"
              >
                {p.cta?.label ?? "Run the calculator"}
              </Link>
            </Button>
          </div>
        </section>

        {/* Related posts */}
        {related.length > 0 && (
          <section className="py-16 bg-white border-t border-gray-200">
            <div className="container max-w-4xl">
              <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight mb-8">
                Related articles
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/blog/${r.slug}`}
                    data-indexing-context="related"
                    className="group rounded-2xl border border-gray-200 bg-white p-5 hover:border-mint-400 hover:shadow-md transition"
                  >
                    <div className="text-xs font-semibold text-mint-700 uppercase tracking-wider mb-2">
                      {CATEGORY_LABELS[r.category]}
                    </div>
                    <h3 className="font-bold text-gray-950 mb-2 group-hover:text-mint-700 transition">
                      {r.title}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {r.description}
                    </p>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-mint-700">
                      Read
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </article>
    </PageShell>
  );
}
