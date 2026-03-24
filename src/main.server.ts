import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { config } from './app/app.module.server';

export default function bootstrap() {
  return bootstrapApplication(AppComponent, config);
}

