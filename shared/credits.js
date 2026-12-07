// One profile per person id; credits are derived from project contributor links.
export function buildCredits(members = [], projects = []) {
  const people = new Map();
  for (const m of members) if (!people.has(m.slug)) people.set(m.slug, { ...m, projects: [] });
  for (const p of projects)
    for (const c of p.contributors || []) {
      const person = people.get(c.member);
      if (person && !person.projects.some(x => x.slug === p.slug))
        person.projects.push({ slug: p.slug, name: p.name, responsibility: c.responsibility || '' });
    }
  return [...people.values()];
}
export const activeTeam = members => (members || [])
  .map((member, index) => ({ member, index }))
  .filter(({ member }) => (member.status || 'active') === 'active')
  .sort((a, b) => (a.member.order ?? a.index) - (b.member.order ?? b.index) || a.index - b.index)
  .map(({ member }) => member);
