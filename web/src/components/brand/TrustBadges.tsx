// Three things that are true of a self-hosted install, each with a small paper drawing.
// Shown on the first step of setup. The drawings are decoration; the words carry the meaning.
const BADGES = [
  { art: '/illustrations/keys-yours.svg', title: 'No passwords stored', sub: 'Keys belong to you' },
  { art: '/illustrations/your-own-roof.svg', title: 'Self-hostable', sub: 'Your hardware, your rules' },
  { art: '/illustrations/every-line.svg', title: 'Open source core', sub: 'Read every line' },
];

export default function TrustBadges() {
  return (
    <div className="badges">
      {BADGES.map(badge => (
        <div className="badge" key={badge.title}>
          <img src={badge.art} alt="" width={104} height={88} />
          <b>{badge.title}</b>
          <span>{badge.sub}</span>
        </div>
      ))}
    </div>
  );
}
