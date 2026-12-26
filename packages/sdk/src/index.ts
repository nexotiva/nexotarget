import { Request, TrustedContext, type Result } from '@nexotiva/nexotarget-schemas';
import { evaluateValidated, result } from '@nexotiva/nexotarget-core';

/** Internal preview, not an authorization endpoint. The second argument must come
 * from an independently trusted operator integration, never the agent or its files. */
export function check(requestInput: unknown, operatorContext: unknown): Result {
  try {
    const request = Request.safeParse(requestInput);
    if (!request.success) return result('DENY','INVALID_REQUEST',null,null,true);
    const context = TrustedContext.safeParse(operatorContext);
    if (!context.success) return result('DENY','INVALID_TRUSTED_CONTEXT',request.data,null,true);
    return evaluateValidated(request.data,context.data);
  } catch {
    // Do not propagate raw validation/driver exceptions or input values.
    return result('DENY','INVALID_TRUSTED_CONTEXT',null,null,true);
  }
}
