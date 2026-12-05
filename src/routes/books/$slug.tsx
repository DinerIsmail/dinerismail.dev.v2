import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { ChevronLeft, Star } from 'lucide-react'

import { proseMdxComponents } from '@/components/prose-mdx-components'
import { TableOfContents } from '@/components/TableOfContents'
import { buttonVariants } from '@/components/ui/button-variants'
import { seo } from '@/lib/seo'
import { cn } from '@/lib/utils'
import { MDXContent } from '@content-collections/mdx/react'
import { allBooks } from 'content-collections'

export const Route = createFileRoute('/books/$slug')({
  beforeLoad: () => ({
    allBooks,
  }),
  loader: async ({ params, context: { allBooks } }) => {
    const slug = params.slug
    const book = allBooks.find((book) => book._meta.path === slug)
    if (!book) {
      throw redirect({
        to: '/books',
      })
    }

    return { book }
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          ...seo({
            title: `${loaderData?.book.title} | Diner Ismail`,
            description: loaderData?.book.description,
          }),
        ]
      : [],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const { book } = Route.useLoaderData()
  return (
    <section className="relative">
      <article className="prose-ui max-w-3xl">
        <header className="not-prose mb-10 flex flex-row items-start gap-6">
          {book.coverImage && (
            <img
              src={book.coverImage}
              alt={`Cover of ${book.title}`}
              className="w-28 shrink-0 rounded-sm shadow-lg sm:w-32"
            />
          )}
          <div className="flex flex-col">
            <h1 className="font-heading text-4xl leading-tight lg:text-5xl">
              {book.title}
            </h1>
            <p className="text-muted-foreground mt-1 text-lg">
              by {book.author}
            </p>
            {book.description && (
              <p className="text-foreground/80 mt-4 max-w-prose text-base leading-relaxed">
                {book.description}
              </p>
            )}
            {book.rating && (
              <span
                className="mt-4 flex items-center gap-1"
                aria-label={`Rated ${book.rating} out of 5`}
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'h-4 w-4',
                      i < book.rating!
                        ? 'fill-accent text-accent'
                        : 'text-muted-foreground/40',
                    )}
                  />
                ))}
              </span>
            )}
          </div>
        </header>
        <MDXContent code={book.mdx} components={proseMdxComponents} />
        <hr className="mt-12" />

        <div className="flex justify-center py-6 lg:py-10">
          <Link
            to="/books"
            className={cn(buttonVariants({ variant: 'ghost' }))}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </div>
      </article>

      {book.toc && (
        <aside className="absolute top-0 left-[calc(100%+3rem)] hidden h-full w-64 xl:block">
          <div className="sticky top-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <TableOfContents toc={book.toc} />
          </div>
        </aside>
      )}
    </section>
  )
}
