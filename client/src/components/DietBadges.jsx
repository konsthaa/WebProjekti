const DIETS = [
  {key: 'veg', short: 'V', label: 'Vegetarian'},
  {key: 'glut', short: 'G', label: 'Gluten-free'},
  {key: 'lacto', short: 'L', label: 'Lactose-free'},
];

const badgeClassName =
  'inline-flex size-6 items-center justify-center rounded-full border border-accent/50 text-xs font-semibold text-accent';

// Shows a badge only for the diets the dish fits: <DietBadges veg glut />
function DietBadges({veg, glut, lacto}) {
  const flags = {veg, glut, lacto};
  const active = DIETS.filter((diet) => flags[diet.key]);

  if (active.length === 0) return null;

  return (
    <ul className="flex gap-1.5">
      {active.map((diet) => (
        <li key={diet.key} className={badgeClassName} title={diet.label}>
          <span aria-hidden="true">{diet.short}</span>
          <span className="sr-only">{diet.label}</span>
        </li>
      ))}
    </ul>
  );
}

// Small letters after a dish name: <DietLetters veg glut /> -> "V, G"
function DietLetters({veg, glut, lacto}) {
  const flags = {veg, glut, lacto};
  const active = DIETS.filter((diet) => flags[diet.key]);

  if (active.length === 0) return null;

  return (
    <span
      className="ml-2 whitespace-nowrap text-xs text-ink/70"
      title={active.map((diet) => diet.label).join(', ')}
    >
      <span aria-hidden="true">
        {active.map((diet) => diet.short).join(', ')}
      </span>
      <span className="sr-only">
        {active.map((diet) => diet.label).join(', ')}
      </span>
    </span>
  );
}

// Explains the badge letters once per page
function DietLegend() {
  return (
    <p className="mb-6 mt-4 text-sm text-ink/70">
      {DIETS.map((diet) => `${diet.short} = ${diet.label}`).join(' · ')}
    </p>
  );
}

export {DietBadges, DietLetters, DietLegend};
