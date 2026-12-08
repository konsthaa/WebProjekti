// What the lunch buffet always includes, and its prices.
// Edit these lists to change the text on the lunch menu page.
const INCLUDED = ['Hot dishes', 'Salad buffet', 'Coffee and tea', 'Water and soda'];

const PRICES = [
  {label: 'Lunch', price: '13.50 €'},
  {label: 'Students', price: '11.50 €'},
  {label: 'Pensioners', price: '11.50 €'},
];

function LunchInfo() {
  return (
    <section aria-label="Lunch buffet information" className="mt-10 space-y-6">
      <div className="rounded-xl border border-l-4 border-ink/15 border-l-accent bg-surface p-5">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-accent">
          Included in lunch
        </h3>
        <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
          {INCLUDED.map((entry) => (
            <li key={entry} className="flex items-start gap-2 text-ink/90">
              <span
                aria-hidden="true"
                className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
              />
              {entry}
            </li>
          ))}
        </ul>
      </div>

      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        {PRICES.map(({label, price}) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-3 border-b border-ink/15 pb-2"
          >
            <dt className="text-ink/70">{label}</dt>
            <dd className="text-right font-semibold text-ink">{price}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default LunchInfo;
