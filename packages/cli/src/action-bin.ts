import {evaluateAction,writeActionOutputs} from './github-action.js';

try{
  const report=await evaluateAction(process.env);
  await writeActionOutputs(process.env.GITHUB_OUTPUT,report);
  const r=report.result;
  process.stdout.write('NexoTarget advisory preflight: '+r.decision+' / '+r.reasonCode+
    ' ('+report.actionCode+'). No operation executed.\n');
  process.exitCode=r.exitCode;
}catch{
  process.stderr.write('NexoTarget could not complete the advisory preflight or publish its outputs.\n');
  process.exitCode=2;
}
