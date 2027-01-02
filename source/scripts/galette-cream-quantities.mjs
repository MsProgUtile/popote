const prefix='famille-galette-rois-';
const groups=new Set(['Crème pâtissière','Crème d’amande']);
const factors=new Map([[prefix+'frangipane',1.15],[prefix+'poire-chocolat',1.10],[prefix+'banane-chocolat',1.10]]);
export function increaseGaletteCreams(recipe){
 const factor=factors.get(recipe.id);
 if(!factor||(recipe.catalogRevision??0)>=22)return recipe;
 const next=structuredClone(recipe);
 for(const item of next.ingredients){
  if(!groups.has(item.group))continue;
  const amount=Number(item.quantity);
  if(!Number.isFinite(amount))throw Error('Quantité inattendue : '+item.id);
  if(item.unit===''&&/œuf/.test(item.name)){
   // Reference weights without shell: one yolk 17 g, one whole egg 50 g.
   item.quantity=String(Math.round(amount*factor*(item.name.includes('jaune')?17:50)*10)/10);
   item.unit='g';
   item.detail=item.name.includes('jaune')?'mélangé puis pesé, sans blanc':'battu puis pesé, sans coquille';
  }else item.quantity=String(Math.round(amount*factor*100)/100);
 }
 const percent=Math.round((factor-1)*100);
 next.notes+='\n\nAprès essai familial : crème pâtissière et crème d’amande augmentées de '+percent+' %, pour la même galette de 8 parts. Pâte, dorure, fruits et chocolat inchangés. Pour les crèmes, mélanger les jaunes ou battre les œufs entiers, puis peser la quantité indiquée sans coquille (repères : un jaune ≈ 17 g, un œuf entier ≈ 50 g). La dorure reste à part.';
 next.equipment+='\nBalance de cuisine';
 const custard=next.steps.find(s=>s.group==='Crème pâtissière');
 if(!custard)throw Error('Étape crème pâtissière absente');
 custard.text=custard.text.replace('Fouetter le jaune d’œuf avec','Fouetter la quantité pesée de jaune d’œuf avec');
 const almond=next.steps.find(s=>s.group==='Crème d’amande');
 if(!almond)throw Error('Étape crème d’amande absente');
 almond.text=almond.text.replace('puis les œufs de ce groupe','puis la quantité pesée d’œuf battu de ce groupe');
 next.catalogRevision=22;
 next.updatedAt='2027-01-02T12:00:00.000Z';
 return next;
}
