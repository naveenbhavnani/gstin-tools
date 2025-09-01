type GstStateCode = '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09' | '10' | '11' | '12' | '13' | '14' | '15' | '16' | '17' | '18' | '19' | '20' | '21' | '22' | '23' | '24' | '26' | '27' | '28' | '29' | '30' | '31' | '32' | '33' | '34' | '35' | '36' | '37' | '38' | '97' | '99';
type PanType = 'P' | 'C' | 'H' | 'F' | 'A' | 'B' | 'L' | 'J' | 'G' | 'T' | 'N' | 'K';
interface ParsedGSTIN {
    raw: string;
    stateCode: GstStateCode;
    stateName: string;
    pan: string;
    panType: PanType;
    entity: string;
    defaultZ: 'Z';
    checkDigit: string;
}
type ValidateIssue = {
    code: 'length';
    message: string;
} | {
    code: 'format';
    message: string;
} | {
    code: 'state';
    message: string;
} | {
    code: 'pan';
    message: string;
} | {
    code: 'entity';
    message: string;
} | {
    code: 'defaultZ';
    message: string;
} | {
    code: 'checksum';
    message: string;
};
interface ValidateOptions {
    allowSpecialStates?: boolean;
    collectAllIssues?: boolean;
    normalizeInput?: boolean;
}
interface ValidateResult {
    ok: boolean;
    parsed?: ParsedGSTIN;
    issues?: ValidateIssue[];
}
interface PanValidationResult {
    ok: boolean;
    type?: PanType;
}

export type { GstStateCode as G, PanType as P, ValidateIssue as V, ParsedGSTIN as a, ValidateOptions as b, ValidateResult as c, PanValidationResult as d };
