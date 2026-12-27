// The CLI and reference worker use the same descriptor-bound operator config reader.
// Existing security regressions exercise this shared implementation.
export {readOperatorConfig,readConfigFromHandle} from '@nexotiva/nexotarget-sdk/operator-config';
