/**
 * Cache Components fails the build when generateStaticParams returns nothing, so an index with no
 * problems yet prerenders a placeholder instead. No problem has this slug, so it renders not-found.
 */
export function staticParams(slugs: string[]): { slug: string }[] {
  return (slugs.length > 0 ? slugs : ['__none__']).map((slug) => ({ slug }));
}
