import { ValueTransformer } from 'typeorm';

export class DecimalTransformer implements ValueTransformer {
  to(data?: number | string | null): string | null {
    if (data === null || data === undefined) {
      return null;
    }
    return String(data);
  }

  from(data?: string | null): string | null {
    if (data === null || data === undefined) {
      return null;
    }
    return data;
  }
}

export const decimalTransformer = new DecimalTransformer();
