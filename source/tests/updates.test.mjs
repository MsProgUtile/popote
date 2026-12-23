import test from 'node:test';
import assert from 'node:assert/strict';
import { createAutoUpdates } from '../src/updates.js';
const turn=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(){
  const state={safe:true,reloads:0,messages:[],scheduled:[],settle:async()=>{}};
  const worker={state:'installed',postMessage:m=>state.messages.push(m)};
  const updates=createAutoUpdates({canApply:()=>state.safe,settle:()=>state.settle(),reload:()=>state.reloads++,schedule:cb=>{state.scheduled.push(cb);return state.scheduled.length;}});
  return {state,worker,updates};
}
test('active une mise à jour disponible sans clic et recharge après changement de contrôleur',async()=>{
  const {state,worker,updates}=fixture();updates.available(worker);await turn();
  assert.deepEqual(state.messages,['SKIP_WAITING']);assert.equal(state.reloads,0);
  updates.controllerChanged();await turn();assert.equal(state.reloads,1);
  updates.controllerChanged();updates.reconsider();await turn();assert.equal(state.reloads,1);
});
test('diffère une mise à jour pendant une saisie ou une activité protégée',async()=>{
  const {state,worker,updates}=fixture();state.safe=false;updates.available(worker);await turn();
  assert.deepEqual(state.messages,[]);assert.equal(state.scheduled.length,1);
  state.safe=true;state.scheduled.shift()();await turn();assert.deepEqual(state.messages,['SKIP_WAITING']);
});
test('attend la fin des écritures et recontrôle si une saisie a commencé entre-temps',async()=>{
  const {state,worker,updates}=fixture();let finish;
  state.settle=()=>new Promise(resolve=>{finish=resolve;});
  updates.available(worker);await turn();assert.deepEqual(state.messages,[]);
  state.safe=false;finish();await turn();assert.deepEqual(state.messages,[]);
  state.settle=async()=>{};state.safe=true;updates.reconsider();await turn();assert.deepEqual(state.messages,['SKIP_WAITING']);
});
test('protège la page si une autre fenêtre active la nouvelle version pendant une modification',async()=>{
  const {state,updates}=fixture();state.safe=false;updates.controllerChanged();await turn();assert.equal(state.reloads,0);
  state.safe=true;updates.reconsider();await turn();assert.equal(state.reloads,1);
});
test('ne poste pas plusieurs fois le message et ne lance pas de mises à jour concurrentes',async()=>{
  const {state,worker,updates}=fixture();updates.available(worker);updates.available(worker);updates.reconsider();await turn();
  updates.reconsider();await turn();assert.deepEqual(state.messages,['SKIP_WAITING']);
});
test('une erreur transitoire d’activation attend la prochaine tentative sûre',async()=>{
  const {state,worker,updates}=fixture();let first=true;
  worker.postMessage=message=>{if(first){first=false;throw new Error('worker pas prêt');}state.messages.push(message);};
  updates.available(worker);await turn();assert.deepEqual(state.messages,[]);
  state.scheduled.shift()();await turn();assert.deepEqual(state.messages,['SKIP_WAITING']);
});
test('un worker abandonné ne recharge pas le carnet',async()=>{
  const {state,worker,updates}=fixture();worker.state='redundant';updates.available(worker);await turn();assert.deepEqual(state.messages,[]);assert.equal(state.reloads,0);
});
