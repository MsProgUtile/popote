// Activate a downloaded update only when the page can safely pause its work.
export function createAutoUpdates({canApply,settle,reload,schedule=callback=>setTimeout(callback,1000)}){
  let waiting=null,changed=false,running=false,reloaded=false,retry=null;
  const requested=new WeakSet();
  function later(){if(retry===null&&!reloaded)retry=schedule(()=>{retry=null;void run();});}
  async function run(){
    if(running||reloaded||(!waiting&&!changed))return;
    if(!canApply()){later();return;}
    running=true;
    try{
      await settle();
      // An edit may have started while an IndexedDB write was completing.
      if(!canApply()){later();return;}
      if(changed){reloaded=true;reload();return;}
      if(waiting?.state==='redundant'){waiting=null;return;}
      if(waiting&&!requested.has(waiting)){
        waiting.postMessage('SKIP_WAITING');requested.add(waiting);
      }
    }catch{later();}finally{running=false;if(changed&&!reloaded)later();}
  }
  return {
    available(worker){if(worker){waiting=worker;void run();}},
    controllerChanged(){changed=true;void run();},
    reconsider(){void run();}
  };
}
