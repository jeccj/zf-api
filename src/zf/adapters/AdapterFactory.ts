import type { MemoryCaptchaStore } from '../../store/MemoryCaptchaStore.js';
import type { MemorySessionStore } from '../../store/MemorySessionStore.js';
import { getSchoolConfig } from '../../config/schools.js';
import type { BaseZFAdapter } from './BaseZFAdapter.js';
import { GenericZFAdapter } from './GenericZFAdapter.js';
import { ZjutCasAdapter } from './ZjutCasAdapter.js';

export class AdapterFactory {
  constructor(
    private readonly sessionStore: MemorySessionStore,
    private readonly captchaStore: MemoryCaptchaStore
  ) {}

  getAdapter(schoolCode: string): BaseZFAdapter {
    const school = getSchoolConfig(schoolCode);
    if (school?.systemType === 'zjut_cas_zf') {
      return new ZjutCasAdapter(this.sessionStore);
    }

    // TODO: Add NewZFAdapter, OldZFAdapter, CasZFAdapter and WebVpnAdapter when a real school requires it.
    return new GenericZFAdapter(this.sessionStore, this.captchaStore);
  }
}
