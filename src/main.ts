import './styles/main.css';

import { z } from 'zod';

import { browserDeps } from './ui/browserDeps';
import { startApp } from './ui/startApp';

z.config({ jitless: true });
startApp(browserDeps(window));
