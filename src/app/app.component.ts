import { Component } from '@angular/core';
import { TetrisComponent } from './tetris/tetris.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TetrisComponent],
  template: `<app-tetris></app-tetris>`,
})
export class AppComponent {}
