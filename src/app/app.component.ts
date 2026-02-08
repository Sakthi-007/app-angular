import { Component } from '@angular/core';
import { FeedComponent } from './components/feed/feed.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FeedComponent],
  template: `
    <div class="app-container">
      <app-feed></app-feed>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background-color: #f5f5f5;
    }
  `]
})
export class AppComponent {
  title = 'HashedIn Meme App';
}