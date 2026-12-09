// Shared card for menu and lunch menu items. Renders an <li>, so put it
// inside a <ul>. Optional parts are skipped when not given; `children` is
// the action area (e.g. an "Add to cart" button).
function ItemCard({name, price, category, description, imageUrl, badges, children}) {
  return (
    <li className="flex gap-4 rounded-xl border border-ink/15 bg-surface p-4 transition-colors hover:border-accent/60 sm:p-5">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg font-semibold text-ink">{name}</h3>
          <span className="shrink-0 text-lg font-bold text-accent">
            {Number(price).toFixed(2)} €
          </span>
        </div>

        {category && <p className="text-sm text-ink/60">{category}</p>}
        {description && <p className="mt-2 text-ink/80">{description}</p>}
        {badges && <div className="mt-3">{badges}</div>}
        {children && <div className="mt-3">{children}</div>}
      </div>

      {imageUrl && (
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          className="h-24 w-28 shrink-0 rounded-lg object-cover sm:h-28 sm:w-36"
        />
      )}
    </li>
  );
}

export default ItemCard;
