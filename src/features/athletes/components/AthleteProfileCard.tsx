import type { Athlete } from '@/core/domain/types';

export function AthleteProfileCard({ athlete }: { athlete: Athlete }) {
  const items: [string, string | number][] = [
    ['Number', athlete.number],
    ['Position', athlete.position],
    ['Age', athlete.age],
    ['Body mass', `${athlete.massKg} kg`],
    ['HR max', `${athlete.maxHr} bpm`],
  ];
  return (
    <dl className="profile">
      {items.map(([label, value]) => (
        <div key={label} className="profile__item">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
