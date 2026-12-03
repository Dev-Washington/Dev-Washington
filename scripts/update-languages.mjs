import fs from "node:fs/promises";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const account = "Dev-Washington";
const excluded = new Set([
  "dev-washington",
  "duna-tech",
  "agr-crm",
  "landpag-jonh",
  "plat-curso-jonh",
  "grupofluxy-crm",
]);
const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "Dev-Washington-profile",
};
if (process.env.GH_TOKEN)
  headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
async function api(endpoint) {
  const r = await fetch(`https://api.github.com/${endpoint}`, { headers });
  if (!r.ok) throw Error(`GitHub ${r.status}: ${endpoint}`);
  return r.json();
}
let repositories = [];
for (let page = 1; ; page++) {
  const batch = await api(
    `users/${account}/repos?per_page=100&type=owner&page=${page}`,
  );
  repositories.push(...batch);
  if (batch.length < 100) break;
}
repositories = repositories.filter(
  (r) =>
    !r.private && !r.fork && !r.archived && !excluded.has(r.name.toLowerCase()),
);
const totals = {};
const results = await Promise.all(
  repositories.map(async (r) => ({
    name: r.name,
    languages: await api(`repos/${account}/${r.name}/languages`),
  })),
);
for (const repo of results)
  for (const [language, bytes] of Object.entries(repo.languages))
    totals[language] = (totals[language] || 0) + bytes;
const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
const total = sorted.reduce((n, [, v]) => n + v, 0);
const colors = {
  JavaScript: "#f7df1e",
  TypeScript: "#3178c6",
  HTML: "#e34f26",
  CSS: "#b58bff",
  PHP: "#9298d0",
  Python: "#53c7ee",
  PLpgSQL: "#336791",
  Shell: "#89e051",
};
const top = sorted.slice(0, 4);
if (sorted.length > 4)
  top.push(["Outras / Other", sorted.slice(4).reduce((s, [, n]) => s + n, 0)]);
const date = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Sao_Paulo",
}).format(new Date());
let position = 32;
const bars = top
  .map(([name, bytes]) => {
    const width = (836 * bytes) / total;
    const rect = `<rect x="${position.toFixed(2)}" y="84" width="${width.toFixed(2)}" height="12" fill="${colors[name] || "#6e849e"}"/>`;
    position += width;
    return rect;
  })
  .join("");
const labels = top
  .map(([name, bytes], i) => {
    const x = 32 + i * 169;
    return `<circle cx="${x + 5}" cy="132" r="4" fill="${colors[name] || "#6e849e"}"/><text x="${x + 17}" y="137" fill="#e6edf7" font-size="13">${name}</text><text x="${x}" y="163" fill="#fff" font-size="22" font-weight="600">${((bytes / total) * 100).toFixed(1)}%</text>`;
  })
  .join("");
const render = (english) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="216" viewBox="0 0 900 216" role="img" aria-labelledby="title desc"><title id="title">${english ? "Most used languages in public repositories" : "Linguagens mais presentes nos repositórios públicos"}</title><desc id="desc">${top.map(([n, b]) => `${n}: ${((b / total) * 100).toFixed(1)}%`).join(", ")}. ${english ? "Based on code size; not a measure of proficiency." : "Baseado no tamanho do código; não mede proficiência."}</desc><rect x=".5" y=".5" width="899" height="215" rx="12" fill="#0c1220" stroke="#29314e"/><g font-family="Arial,Helvetica,sans-serif"><text x="32" y="38" fill="#f1f5ff" font-size="20" font-weight="600">${english ? "Languages in public repositories" : "Linguagens nos repositórios públicos"}</text><text x="32" y="61" fill="#a9b7cf" font-size="12">${repositories.length} ${english ? "active repositories · code size reported by GitHub" : "repositórios ativos · tamanho de código informado pelo GitHub"}</text><clipPath id="bar"><rect x="32" y="84" width="836" height="12" rx="6"/></clipPath><g clip-path="url(#bar)">${bars}</g>${labels}<text x="32" y="196" fill="#91a2bd" font-size="11">${english ? "Snapshot" : "Atualização"}: ${date} · ${english ? "Private repositories and forks are not included." : "Repositórios privados e forks não estão incluídos."}</text></g></svg>`;
await fs.mkdir(path.join(root, "assets"), { recursive: true });
await fs.writeFile(path.join(root, "assets/languages.svg"), render(false));
await fs.writeFile(path.join(root, "assets/languages.en.svg"), render(true));
await fs.writeFile(
  path.join(root, "assets/languages.json"),
  JSON.stringify(
    {
      updated: date,
      scope:
        "public, owned, active repositories; excludes forks, the profile repository and repositories selected for removal",
      repositories: results,
      totalBytes: total,
      languages: totals,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  JSON.stringify({
    repositories: repositories.length,
    languages: top.map(([name, bytes]) => ({
      name,
      percent: Number(((bytes / total) * 100).toFixed(1)),
    })),
  }),
);
