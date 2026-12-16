import { z } from 'zod';

import { datReply } from './datReply';
import { startWorker } from './startWorker';

z.config({ jitless: true });
startWorker(globalThis, datReply);
