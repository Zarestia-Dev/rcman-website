import { inject, provideAppInitializer } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

import { App } from './app/app';
import { LanguagePreference } from './app/language';

bootstrapApplication(App, {
  providers: [provideAppInitializer(() => inject(LanguagePreference).ready)],
}).catch((error: unknown) => console.error(error));
