import { G as GstStateCode } from './types-CvhNKY3b.mjs';

declare const GST_STATE_CODES: Record<GstStateCode, string>;
declare const DEPRECATED_STATE_CODES: readonly ["25"];
declare function gstStateName(code: GstStateCode): string | undefined;
declare function gstStateName(code: string): string | undefined;
declare function isValidStateCode(code: string, options?: {
    allowSpecial?: boolean;
}): code is GstStateCode;

export { DEPRECATED_STATE_CODES, GST_STATE_CODES, gstStateName, isValidStateCode };
