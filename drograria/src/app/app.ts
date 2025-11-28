import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header, Footer, CommonModule],
  template: `
    <ng-container *ngIf="!isLoginPage()">
      <app-header></app-header>
    </ng-container>

    <main class="conteudo">
      <router-outlet></router-outlet>
    </main>

    <ng-container *ngIf="!isLoginPage()">
      <app-footer></app-footer>
    </ng-container>
  `,
  styleUrls: ['./app.css']
})
export class App {
  constructor(private router: Router) {}

  isLoginPage() {
    return this.router.url === '/login';
  }
}
