import fs from 'fs'
import { parse } from 'node-html-parser'
import { titreCritique } from '../../titres.mjs'
const R = new URL('../../../', import.meta.url).pathname.replace(/\/$/, '')
// ancienne règle du titre (avant correction), pour savoir quelles fiches sont touchées
const ancienTitreCartouche = t => { const m = (t || '').match(/\*{1,3}([^*]+)\*{1,3}/); return m ? m[1].trim().replace(/[.*]$/, '') : null }
// Usage : node scripts/sql/titres/generer.mjs <dossier des articles> <dossier des Jokers> (fichiers pN.json de l'API WordPress)
const D = process.argv[2]
const J = process.argv[3]
const lire = d => fs.readdirSync(d).filter(f => /^p\d+\.json$/.test(f)).flatMap(f => JSON.parse(fs.readFileSync(`${d}/${f}`)))
const jokers = new Set(lire(J).map(p => p.slug))
const posts = lire(D)
const q = s => `'${s.replace(/'/g, "''")}'`
const lignes = [], bilan = { entites: 0, fragment: 0, jokers: 0 }, avantApres = []
for (const post of posts) {
  const ancien = post.title?.rendered?.replace(/&amp;/g, '&').replace(/<[^>]+>/g, '') || ''
  const header = parse(post.content?.rendered || '').querySelectorAll('p')[0]?.text?.trim() || parse(post.excerpt?.rendered || '').text?.trim()
  const frag = ancienTitreCartouche(header)
  const nouveau = titreCritique(post)
  const ent = /&(#\d+|#x[\da-f]+|[a-z]+);/i.test(ancien)
  if (!ent && !frag && ancien.trim() === nouveau) continue
  if (ent) bilan.entites++
  if (frag) bilan.fragment++
  if (jokers.has(post.slug)) bilan.jokers++
  lignes.push(`  (${q(post.slug)}, ${q(nouveau)})`)
  avantApres.push(`${post.slug}\n  avant : ${frag || ancien}\n  après : ${nouveau}`)
}
const sql = `-- Titres des critiques : entités HTML visibles (&nbsp;, &#038;…) et titres pris dans un fragment de générique
-- Projet Supabase : « phono crescendo ». Généré par scripts/sql/titres/generer.mjs (relecture des articles WordPress).
-- ${lignes.length} critiques corrigées (${bilan.jokers} Jokers) : ${bilan.entites} avec entités, ${bilan.fragment} titrées par un fragment du cartouche.
-- Le titre devient le titre de l'article, décodé. Rien d'autre n'est modifié.
begin;

update albums a set title = v.t, article_title = v.t
from (values
${lignes.join(',\n')}
) v(id, t)
where a.id = v.id and (a.title is distinct from v.t or a.article_title is distinct from v.t);

select count(*) filter (where title ~ '&(#[0-9]+|#x[0-9a-fA-F]+|[a-zA-Z]+);') as titres_avec_entites,
       count(*) filter (where article_title ~ '&(#[0-9]+|#x[0-9a-fA-F]+|[a-zA-Z]+);') as titres_article_avec_entites
from albums;

commit;
`
fs.mkdirSync(`${R}/scripts/sql/titres`, { recursive: true })
fs.writeFileSync(`${R}/scripts/sql/titres/01-titres.sql`, sql)
fs.writeFileSync(`${R}/controle/titres-avant-apres.txt`, avantApres.join('\n\n') + '\n')
console.log(posts.length, 'articles ;', lignes.length, 'corrigés', bilan)
