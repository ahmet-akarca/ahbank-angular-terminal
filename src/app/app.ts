import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './layout/navbar/navbar.component';
import { AuthModalComponent } from './shared/auth-modal/auth-modal.component';
import { NotepadDrawerComponent } from './shared/notepad-drawer/notepad-drawer.component';
import { TranslatePipe } from './shared/pipes/translate.pipe';
import { TradeDrawerComponent } from './shared/trade-drawer/trade-drawer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    TradeDrawerComponent,
    NotepadDrawerComponent,
    AuthModalComponent,
    TranslatePipe,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  isAuthOpen = false;
}
