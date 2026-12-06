import {listTasks,runDiagnostic} from './diagnostics.mjs';
const args=process.argv.slice(2);
if(args.length!==1){console.error('Usage: node cli.mjs --list | <task>');process.exitCode=2;}
else if(args[0]==='--list'){console.log(JSON.stringify(listTasks(),null,2));}
else {const result=await runDiagnostic(args[0]);console.log(JSON.stringify(result,null,2));process.exitCode=result.ok?0:1;}
