import type { GstStateCode } from './types.js';

export const GST_STATE_CODES: Record<GstStateCode, string> = {
  '01': 'Jammu & Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '26': 'Dadra & Nagar Haveli and Daman & Diu',
  '27': 'Maharashtra',
  '28': 'Andhra Pradesh (before division)',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman & Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh (new)',
  '38': 'Ladakh',
  '97': 'Other Territory',
  '99': 'Centre Jurisdiction',
};

export const DEPRECATED_STATE_CODES = ['25'] as const;

export function gstStateName(code: GstStateCode): string | undefined;
export function gstStateName(code: string): string | undefined;
export function gstStateName(code: string): string | undefined {
  return GST_STATE_CODES[code as GstStateCode];
}

export function isValidStateCode(
  code: string,
  options: { allowSpecial?: boolean } = {}
): code is GstStateCode {
  const { allowSpecial = true } = options;
  
  if (DEPRECATED_STATE_CODES.includes(code as never)) {
    return false;
  }
  
  const isSpecialCode = code === '97' || code === '99';
  if (isSpecialCode && !allowSpecial) {
    return false;
  }
  
  return code in GST_STATE_CODES;
}