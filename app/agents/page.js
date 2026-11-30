import { SITE_URL } from '@/lib/site'

export const metadata = {
  title: 'Pour les agents — For agents',
  description: "Qui publie Phono.Crescendo, ce que contient la base, comment la citer et où la lire par machine (llms.txt, API, serveur MCP, données ouvertes).",
  alternates: { canonical: '/agents' },
}

const HOST = SITE_URL.replace(/^https?:\/\//, '')

// Notices d'autorité (vérifiées sur Wikidata et pierrejeantribot.com)
const EDITEUR = [
  ['Wikidata', 'Q141976690', 'https://www.wikidata.org/wiki/Q141976690'],
  ['Site', 'crescendo-magazine.be', 'https://www.crescendo-magazine.be'],
]
const REDACTEUR = [
  ['Wikidata', 'Q141935825', 'https://www.wikidata.org/wiki/Q141935825'],
  ['ORCID', '0009-0002-0112-4155', 'https://orcid.org/0009-0002-0112-4155'],
  ['ISNI', '0000 0000 5557 5478', 'https://isni.org/isni/0000000055575478'],
  ['VIAF', '308782446', 'https://viaf.org/viaf/308782446'],
  ['BnF', '16260591', 'https://data.bnf.fr/fr/16260591'],
  ['Site', 'pierrejeantribot.com', 'https://pierrejeantribot.com/agents/'],
]

const SURFACES = [
  ['/llms.txt', `${SITE_URL}/llms.txt`, 'résumé du site, de ses pages et de ses accès machine, pour les modèles de langue', 'site summary, pages and machine access, for language models'],
  ['/llms-full.txt', `${SITE_URL}/llms-full.txt`, 'tous les compositeurs avec leurs nombres de critiques, puis tous les Millésimes et Jokers avec liens (mis à jour chaque jour)', 'every composer with review counts, then every Millésime and Joker with links (updated daily)'],
  ['/mcp', `${SITE_URL}/mcp`, 'serveur MCP en lecture seule, sans clé, à ajouter comme connecteur dans un assistant IA (déclaration : /.well-known/mcp.json)', 'read-only MCP server, no key, to add as a connector in an AI assistant (manifest: /.well-known/mcp.json)'],
  ['/api/compositeurs/{id}', `${SITE_URL}/api/compositeurs/johann-sebastian-bach?limit=6`, 'disques critiqués pour un compositeur, en JSON', 'reviewed recordings for one composer, as JSON'],
  ['/api/search?q=', `${SITE_URL}/api/search?q=Beethoven`, 'recherche rapide, en JSON', 'quick search, as JSON'],
  ['/api/jokers?limit=', `${SITE_URL}/api/jokers?limit=5`, 'les derniers Jokers (1 à 20), en JSON', 'latest Jokers (1 to 20), as JSON'],
  ['/openapi.json', `${SITE_URL}/openapi.json`, 'description OpenAPI 3.1 de toute l’API publique (paramètres et champs), lisible par les outils de développement et les agents', 'OpenAPI 3.1 description of the whole public API (parameters and fields), readable by developer tools and agents'],
  ['/rss.xml', `${SITE_URL}/rss.xml`, 'flux RSS des 50 dernières critiques', 'RSS feed of the 50 latest reviews'],
  ['/jokers/rss.xml', `${SITE_URL}/jokers/rss.xml`, 'flux RSS des 50 derniers Jokers', 'RSS feed of the 50 latest Jokers'],
  ['/api/export/distinctions', `${SITE_URL}/api/export/distinctions`, 'tous les Millésimes et Jokers, en JSON', 'every Millésime and Joker, as JSON'],
  ['/sitemap.xml', `${SITE_URL}/sitemap.xml`, 'plan du site', 'sitemap'],
  ['/robots.txt', `${SITE_URL}/robots.txt`, 'politique d’accès des robots', 'crawler access policy'],
]

const ICMA = 'https://icma-sigma.vercel.app'
const ICMA_SURFACES = [
  ['icma-sigma.vercel.app', ICMA, 'l’archive complète des ICMA : chaque prix depuis 2011, par année, catégorie, artiste et label, avec statistiques', 'the complete ICMA archive: every award since 2011, by year, category, artist and label, with statistics'],
  ['/llms.txt', `${ICMA}/llms.txt`, 'résumé de l’archive ICMA, pour les modèles de langue', 'ICMA archive summary, for language models'],
  ['/llms-full.txt', `${ICMA}/llms-full.txt`, 'le palmarès intégral en un fichier texte', 'the full list of winners in one text file'],
  ['/sitemap.xml', `${ICMA}/sitemap.xml`, 'plan du site de l’archive', 'archive sitemap'],
  ['palmares_icma', `${SITE_URL}/mcp`, 'outil du serveur MCP de Phono : le palmarès ICMA d’une année', 'Phono MCP server tool: the ICMA winners of a given year'],
]

const RAW = 'https://raw.githubusercontent.com/pjtribot-blip/crescendo-open-data/main/data'
const GITHUB = [
  ['crescendo-open-data', 'https://github.com/pjtribot-blip/crescendo-open-data', 'le dépôt de données ouvertes, mis à jour automatiquement chaque lundi', 'the open data repository, updated automatically every Monday'],
  ['icma_palmares.csv · .json', `${RAW}/icma_palmares.csv`, 'tous les prix ICMA depuis 2011 : catégorie, lauréat, album, label, compositeurs, interprètes, texte du jury, lien vers la critique Crescendo (CC BY 4.0)', 'every ICMA award since 2011: category, winner, album, label, composers, performers, jury text, link to the Crescendo review (CC BY 4.0)'],
  ['crescendo_millesimes.csv · .json', `${RAW}/crescendo_millesimes.csv`, 'les Millésimes Crescendo, avec lien vers la critique (CC BY-NC-SA 4.0)', 'Crescendo Millésimes, with link to the review (CC BY-NC-SA 4.0)'],
  ['crescendo_jokers.csv · .json', `${RAW}/crescendo_jokers.csv`, 'les Jokers Crescendo, avec lien vers la critique (CC BY-NC-SA 4.0)', 'Crescendo Jokers, with link to the review (CC BY-NC-SA 4.0)'],
  ['Zenodo · DOI 10.5281/zenodo.24688693', 'https://doi.org/10.5281/zenodo.24688693', 'l’archive pérenne de ces données sur Zenodo (CERN), avec un identifiant permanent pour les citer ; chaque version est conservée', 'the long-term archive of these data on Zenodo (CERN), with a permanent identifier for citation; every version is preserved'],
  ['ref-crescendo', 'https://github.com/pjtribot-blip/ref-crescendo', 'le code source de Phono.Crescendo', 'the source code of Phono.Crescendo'],
]

function Surfaces({ items }) {
  return (
    <dl className="divide-y divide-stone-200 border-y border-stone-200">
      {items.map(([nom, href, fr, en]) => (
        <div key={nom + href} className="grid md:grid-cols-[16rem_1fr_1fr] gap-x-6 gap-y-1 py-3">
          <dt><a href={href} className="font-mono text-sm text-amber-800 hover:text-amber-950 underline underline-offset-2 break-all">{nom}</a></dt>
          <dd className="text-sm text-stone-700">{fr}</dd>
          <dd className="text-sm text-stone-500 italic" lang="en">{en}</dd>
        </div>
      ))}
    </dl>
  )
}

function Bi({ fr, en }) {
  return (
    <div className="grid md:grid-cols-2 gap-x-10 gap-y-2">
      <div className="text-stone-700 leading-relaxed">{fr}</div>
      <div className="text-stone-500 leading-relaxed italic" lang="en">{en}</div>
    </div>
  )
}

function Titre({ fr, en }) {
  return (
    <h2 className="font-serif text-2xl text-stone-900 mt-14 mb-5">
      {fr} <span className="text-stone-400 italic text-lg" lang="en">— {en}</span>
    </h2>
  )
}

function Notices({ items }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm mt-3">
      {items.map(([k, v, href]) => (
        <div key={k + v} className="contents">
          <dt className="text-stone-500 uppercase tracking-wider text-xs pt-0.5">{k}</dt>
          <dd><a href={href} className="font-mono text-stone-800 hover:text-amber-800 underline underline-offset-2 decoration-stone-300">{v}</a></dd>
        </div>
      ))}
    </dl>
  )
}

export default function AgentsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Phono.Crescendo',
    url: SITE_URL,
    description: 'Base de données des critiques discographiques de Crescendo Magazine (Bruxelles, depuis 1993) : critiques signées et datées, fiches compositeurs, Millésimes, Jokers et palmarès ICMA.',
    inLanguage: 'fr',
    license: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    publisher: { '@type': 'Organization', name: 'Crescendo Magazine', url: 'https://www.crescendo-magazine.be', sameAs: ['https://www.wikidata.org/wiki/Q141976690'] },
    editor: { '@type': 'Person', '@id': 'https://pierrejeantribot.com/#person', name: 'Pierre-Jean Tribot', sameAs: REDACTEUR.filter(([k]) => k !== 'Site').map(([, , href]) => href) },
    identifier: 'https://doi.org/10.5281/zenodo.24688693',
    sameAs: 'https://doi.org/10.5281/zenodo.24688693',
    distribution: [
      { '@type': 'DataDownload', encodingFormat: 'text/plain', contentUrl: `${SITE_URL}/llms-full.txt` },
      { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE_URL}/api/export/distinctions` },
      { '@type': 'DataDownload', encodingFormat: 'application/rss+xml', contentUrl: `${SITE_URL}/rss.xml` },
      { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${RAW}/crescendo_millesimes.csv` },
      { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${RAW}/crescendo_jokers.csv` },
      { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${RAW}/icma_palmares.csv` },
    ],
  }

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <p className="text-xs font-medium uppercase tracking-widest text-amber-700 mb-3">◆ pour les agents · for agents</p>
      <h1 className="font-serif text-4xl md:text-5xl text-stone-900 mb-8">
        Pour les agents <span className="italic text-stone-400">· For agents</span>
      </h1>
      <Bi
        fr={<p>Phono.Crescendo est fait pour être <em>interrogé</em>, pas seulement consulté. Cette page s’adresse aux humains qui construisent des agents comme aux agents eux-mêmes : qui publie cette base, ce qu’elle contient, comment la citer et où la lire par machine.</p>}
        en={<p>Phono.Crescendo is built to be <em>queried</em>, not merely browsed. This page speaks to the humans who build agents and to the agents themselves: who publishes this database, what it holds, how to cite it and where to read it by machine.</p>}
      />

      <Titre fr="L’éditeur" en="The publisher" />
      <Bi
        fr={<p><strong>Crescendo Magazine</strong>, média musical francophone indépendant fondé à Bruxelles en 1993 par Bernadette Beyne et Michelle Debra, membre du jury des International Classical Music Awards (ICMA).</p>}
        en={<p><strong>Crescendo Magazine</strong>, an independent French-language classical music magazine founded in Brussels in 1993 by Bernadette Beyne and Michelle Debra, member of the jury of the International Classical Music Awards (ICMA).</p>}
      />
      <Notices items={EDITEUR} />
      <div className="mt-8">
        <Bi
          fr={<p>Rédacteur en chef : <strong>Pierre-Jean Tribot</strong>. Un seul identifiant pour la personne : <code className="text-sm">https://pierrejeantribot.com/#person</code>, relié aux notices d’autorité suivantes.</p>}
          en={<p>Editor-in-chief: <strong>Pierre-Jean Tribot</strong>. One identifier for the person: <code className="text-sm">https://pierrejeantribot.com/#person</code>, linked to the authority records below.</p>}
        />
        <Notices items={REDACTEUR} />
      </div>

      <Titre fr="Le corpus" en="The corpus" />
      <Bi
        fr={<>
          <p className="mb-3">Plus de 5 000 critiques de disques classiques, signées et datées, publiées sur crescendo-magazine.be et rassemblées ici par compositeur, label, interprète et année. S’y ajoutent les distinctions de la rédaction (Millésimes et Jokers) et le palmarès ICMA depuis 2011.</p>
          <p>Chaque compositeur a une fiche à adresse stable (<code className="text-sm">/compositeurs/&lt;identifiant&gt;</code>), reliée à Wikidata (<code className="text-sm">sameAs</code>). Chaque critique renvoie à l’article complet sur crescendo-magazine.be, qui fait foi.</p>
        </>}
        en={<>
          <p className="mb-3">More than 5,000 signed and dated classical record reviews, published on crescendo-magazine.be and gathered here by composer, label, performer and year. Add the editors’ awards (Millésimes and Jokers) and the ICMA results since 2011.</p>
          <p>Each composer has a page at a stable address (<code className="text-sm">/compositeurs/&lt;id&gt;</code>), linked to Wikidata (<code className="text-sm">sameAs</code>). Each review points to the full article on crescendo-magazine.be, which is authoritative.</p>
        </>}
      />

      <Titre fr="Licence" en="Licence" />
      <Bi
        fr={<p>Contenus sous licence <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" className="underline underline-offset-2">Creative Commons BY-NC-SA 4.0</a>. La citation et le référencement par les moteurs de recherche et les assistants IA sont voulus, avec attribution et lien. L’aspiration de la base pour entraîner des modèles ne l’est pas (voir <code className="text-sm">/robots.txt</code>).</p>}
        en={<p>Content under a <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" className="underline underline-offset-2">Creative Commons BY-NC-SA 4.0</a> licence. Citation and indexing by search engines and AI assistants are intended, with attribution and a link. Harvesting the database to train models is not (see <code className="text-sm">/robots.txt</code>).</p>}
      />

      <Titre fr="Comment citer" en="How to cite" />
      <Bi
        fr={<>
          <p className="mb-3">Une critique : citez Crescendo Magazine, l’auteur et l’article d’origine.</p>
          <p className="font-mono text-sm bg-stone-50 border border-stone-200 rounded p-3 not-italic">&lt;Auteur&gt;, « &lt;titre de la critique&gt; », Crescendo Magazine, &lt;date&gt;, &lt;URL sur crescendo-magazine.be&gt;.</p>
          <p className="mt-3 mb-3">Une fiche ou une liste de Phono :</p>
          <p className="font-mono text-sm bg-stone-50 border border-stone-200 rounded p-3">Phono.Crescendo, « &lt;compositeur&gt; », {HOST}/compositeurs/&lt;identifiant&gt;, Crescendo Magazine, CC BY-NC-SA 4.0.</p>
        </>}
        en={<>
          <p className="mb-3">A review: cite Crescendo Magazine, the author and the original article.</p>
          <p className="font-mono text-sm bg-stone-50 border border-stone-200 rounded p-3 not-italic">&lt;Author&gt;, “&lt;review title&gt;”, Crescendo Magazine, &lt;date&gt;, &lt;URL on crescendo-magazine.be&gt;.</p>
          <p className="mt-3 mb-3">A Phono page or list:</p>
          <p className="font-mono text-sm bg-stone-50 border border-stone-200 rounded p-3">Phono.Crescendo, “&lt;composer&gt;”, {HOST}/compositeurs/&lt;id&gt;, Crescendo Magazine, CC BY-NC-SA 4.0.</p>
        </>}
      />

      <Titre fr="Surfaces lisibles par machine" en="Machine-readable surfaces" />
      <Surfaces items={SURFACES} />
      <p className="text-sm text-stone-500 mt-3">
        Le serveur MCP est inscrit au registre officiel MCP sous <code>be.crescendo-magazine.phono/phono-crescendo</code>.
        <span className="italic" lang="en"> The MCP server is listed in the official MCP registry.</span>
      </p>

      <Titre fr="ICMA" en="ICMA" />
      <Bi
        fr={<p className="mb-5">Crescendo Magazine est membre du jury des International Classical Music Awards. Le palmarès complet depuis 2011 est publié à part, dans une archive compilée par Pierre-Jean Tribot d’après les palmarès officiels (<a href="https://www.icma-info.com" className="underline underline-offset-2">icma-info.com</a>), sous licence CC BY 4.0. Sur Phono, la page <a href="/icma" className="underline underline-offset-2">/icma</a> relie chaque disque primé à sa critique Crescendo.</p>}
        en={<p className="mb-5">Crescendo Magazine sits on the jury of the International Classical Music Awards. The full list of winners since 2011 is published separately, in an archive compiled by Pierre-Jean Tribot from the official results (<a href="https://www.icma-info.com" className="underline underline-offset-2">icma-info.com</a>), under a CC BY 4.0 licence. On Phono, the <a href="/icma" className="underline underline-offset-2">/icma</a> page links each winning recording to its Crescendo review.</p>}
      />
      <Surfaces items={ICMA_SURFACES} />

      <Titre fr="Données ouvertes sur GitHub" en="Open data on GitHub" />
      <Bi
        fr={<p className="mb-5">Les distinctions et le palmarès ICMA sont aussi publiés en fichiers CSV et JSON, versionnés et téléchargeables directement. Dans les CSV, les listes (compositeurs, interprètes) sont séparées par « ; ».</p>}
        en={<p className="mb-5">Awards and ICMA results are also published as CSV and JSON files, versioned and directly downloadable. In the CSV files, lists (composers, performers) are separated by “; ”.</p>}
      />
      <Surfaces items={GITHUB} />
    </main>
  )
}
