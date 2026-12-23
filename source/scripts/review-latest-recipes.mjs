import fs from 'node:fs/promises';
const {version}=JSON.parse(await fs.readFile('package.json','utf8'));
const catalog=JSON.parse(await fs.readFile('public/seeds.json','utf8'));
const recipes=catalog.filter(r=>r.introducedIn>=8);
const lines=[`# Popote ${version} — 29 nouvelles recettes`,'79 recettes au total, toutes illustrées. Noms des courses et de Mon frigo harmonisés ; les formes usuelles au singulier et au pluriel sont regroupées.','Les préparations sont des propositions familiales, sauf la tarte au chocolat issue de la fiche Maison Philippe Conticini fournie par le lien partagé. Le PDF ne porte pas le nom de Cyril Lignac.'];
for(const r of recipes){lines.push(`## ${r.title} — ${r.servings} parts`,r.notes,`Préparation : ${r.prep}. Cuisson : ${r.cook||'sans cuisson'}. Repos : ${r.rest||'aucun'}.`,...r.ingredients.map(i=>`- ${[i.quantity,i.unit,i.name].filter(Boolean).join(' ')}${i.detail?' — '+i.detail:''}${i.group?' ('+i.group+')':''}`),'',...r.steps.map((s,n)=>`${n+1}. **${s.title}.** ${s.text}`),'',`Source : ${r.source}`,'');}
await fs.writeFile(`docs/recettes-v${version}.md`,lines.join('\n\n')+'\n');
