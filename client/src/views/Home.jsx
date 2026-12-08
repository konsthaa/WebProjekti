import {Link} from 'react-router-dom';

/**
 * Renders the home page and its featured restaurant content.
 *
 * @returns {JSX.Element} The home page.
 */
function Home() {
  return (
    <main className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-ink/15 bg-gradient-to-br from-surface to-accent/10 px-6 py-12 sm:px-10 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-accent/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 md:block"
        >
          <img
            src="/pizzamies-clean.webp"
            alt=""
            className="h-full w-full object-cover object-top opacity-75"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 65%, black 100%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 65%, black 100%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface/70 via-surface/10 to-transparent" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">
            RaffiAla · Vantaa
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-ink sm:text-6xl">
            Great food,
            <br />
            relaxed.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink/70">
            Discover our menu, check today's lunch specials, and find your next
            favorite dish.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/menu" className="btn-primary">
              View menu
            </Link>
            <Link
              to="/lunch-menu"
              className="rounded-md border border-ink/20 px-4 py-2 font-medium text-ink hover:bg-canvas"
            >
              Lunch menu
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2>Discover RaffiAla</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            to="/menu"
            className="rounded-2xl border border-ink/15 bg-surface p-6 hover:border-accent"
          >
            <h3 className="text-lg font-semibold text-ink">Menu</h3>
            <p className="mt-2 text-ink/70">
              Browse our selection and choose your favorite.
            </p>
          </Link>

          <Link
            to="/lunch-menu"
            className="rounded-2xl border border-ink/15 bg-surface p-6 hover:border-accent"
          >
            <h3 className="text-lg font-semibold text-ink">Today's lunch</h3>
            <p className="mt-2 text-ink/70">Check today's lunch specials.</p>
          </Link>

          <Link
            to="/restaurant"
            className="rounded-2xl border border-ink/15 bg-surface p-6 hover:border-accent"
          >
            <h3 className="text-lg font-semibold text-ink">Restaurant</h3>
            <p className="mt-2 text-ink/70">
              See opening hours and contact information.
            </p>
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;
