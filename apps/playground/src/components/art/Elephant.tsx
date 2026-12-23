const BOSSES: [number, number, number[]][] = [
  [112, 7, [-18, 0, 18]],
  [134, 6.5, [-15, 0, 15]],
  [155, 6, [-12, 0, 12]],
  [175, 5.5, [-8, 8]],
  [194, 5, [0]],
];

/** A temple elephant in its gold headpiece under a festival umbrella. Fills 240 by 300, standing on y = 300. */
export function Elephant() {
  return (
    <>
      <path d="M120 60V104" stroke="#10231e" strokeWidth="5" />
      <path d="M60 72Q120 -14 180 72Z" fill="#cf2620" />
      <path d="M92 72Q120 -6 148 72Z" fill="#f6b8cc" />
      <path d="M110 72Q120 0 130 72Z" fill="#17693d" />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={66 + i * 12} cy="74" r="6" fill="#ffc629" />)}
      <circle cx="120" cy="20" r="7" fill="#ffc629" />
      <ellipse cx="46" cy="150" rx="44" ry="60" fill="#77828b" />
      <ellipse cx="50" cy="152" rx="26" ry="40" fill="#a99ea6" />
      <ellipse cx="194" cy="150" rx="44" ry="60" fill="#77828b" />
      <ellipse cx="190" cy="152" rx="26" ry="40" fill="#a99ea6" />
      <rect x="58" y="150" width="124" height="132" rx="48" fill="#65707a" />
      <rect x="64" y="226" width="42" height="70" rx="12" fill="#77828b" />
      <rect x="134" y="226" width="42" height="70" rx="12" fill="#77828b" />
      <path d="M70 292a6 6 0 0 1 12 0M88 292a6 6 0 0 1 12 0M140 292a6 6 0 0 1 12 0M158 292a6 6 0 0 1 12 0" fill="#fff" />
      <ellipse cx="120" cy="140" rx="58" ry="62" fill="#8d979f" />
      <path d="M98 170h44v70a22 22 0 0 1-44 0z" fill="#8d979f" />
      <path d="M104 222h32M104 236h32" stroke="#77828b" strokeWidth="3" />
      <path d="M90 192Q80 232 98 246" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
      <path d="M150 192Q160 232 142 246" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
      <path d="M90 92H150L142 186Q120 214 98 186Z" fill="#ffc629" stroke="#cf2620" strokeWidth="4" strokeLinejoin="round" />
      {BOSSES.flatMap(([y, r, xs]) => xs.map((dx) => <circle key={`${y}${dx}`} cx={120 + dx} cy={y} r={r} fill="#d98e00" />))}
      <circle cx="78" cy="150" r="6" fill="#10231e" />
      <circle cx="162" cy="150" r="6" fill="#10231e" />
      <circle cx="80" cy="148" r="2" fill="#fff" />
      <circle cx="164" cy="148" r="2" fill="#fff" />
    </>
  );
}
