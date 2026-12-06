import { spawn } from 'node:child_process';
const tasks = Object.freeze({
  'kernel': Object.freeze(['/usr/bin/uname', '-srm']),
  'uptime': Object.freeze(['/usr/bin/uptime']),
  'disk-root': Object.freeze(['/usr/bin/df', '-Pk', '/']),
  'memory': Object.freeze(['/usr/bin/free', '-k']),
});
const TIMEOUT_MS = 3000;
const MAX_OUTPUT = 16 * 1024;
export function listTasks() { return Object.keys(tasks); }
export async function runDiagnostic(task) {
  if (typeof task !== 'string' || !Object.hasOwn(tasks, task)) return {ok:false,error:'unknown_task'};
  if (process.platform !== 'linux') return {ok:false,error:'unsupported_platform'};
  const [program, ...args] = tasks[task];
  return new Promise(resolve => {
    let child;
    try {
      child = spawn(program,args,{shell:false,cwd:'/',env:{LANG:'C',LC_ALL:'C',PATH:'/usr/bin:/bin'},stdio:['ignore','pipe','pipe']});
    } catch { resolve({ok:false,error:'spawn_failed'}); return; }
    let bytes=0, reason=null, settled=false;
    const stdout=[], stderr=[];
    const finish=result=>{if(settled)return;settled=true;clearTimeout(timer);resolve(result);};
    const stop=why=>{if(reason===null)reason=why;child.kill('SIGKILL');};
    const timer=setTimeout(()=>stop('timeout'),TIMEOUT_MS);
    const collect=target=>chunk=>{
      if(reason)return;
      const allowed=Math.max(0,MAX_OUTPUT-bytes);
      const part=chunk.subarray(0,allowed);
      if(part.length)target.push(part);
      bytes+=part.length;
      if(chunk.length>allowed)stop('output_limit');
    };
    child.stdout.on('data',collect(stdout));
    child.stderr.on('data',collect(stderr));
    child.on('error',()=>finish({ok:false,error:reason||'spawn_failed'}));
    child.on('close',(exitCode,signal)=>finish({ok:reason===null&&exitCode===0,task,exitCode,signal,stdout:Buffer.concat(stdout).toString('utf8'),stderr:Buffer.concat(stderr).toString('utf8'),outputBytes:bytes,error:reason||(exitCode===0?null:'nonzero_exit')}));
  });
}
