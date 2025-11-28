import { Routes } from '@angular/router';
import { ProdutosComponent } from './components/produtos/produtos';
import { CarrinhoComponent } from './components/carrinho/carrinho';
import { LoginComponent } from './components/login/login';
import { AuthGuard } from './components/services/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'produtos', component: ProdutosComponent, canActivate: [AuthGuard] },
  { path: 'carrinho', component: CarrinhoComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '/login' }
];