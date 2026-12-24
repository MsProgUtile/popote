const layoutChoices=['auto','mobile','wide'];
export function createLayoutPreference(root,storage){
  let current='auto';
  const backend=()=>storage===undefined?globalThis.localStorage:storage;
  function set(value){
    current=layoutChoices.includes(value)?value:'auto';
    root.dataset.layout=current;
    try{backend()?.setItem('popote-layout',current);}catch{}
    return current;
  }
  let saved='auto';try{saved=backend()?.getItem('popote-layout')||'auto';}catch{}
  set(saved);
  return {get:()=>current,set};
}
