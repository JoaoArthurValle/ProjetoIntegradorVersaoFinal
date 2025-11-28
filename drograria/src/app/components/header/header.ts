import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';              
import { CarrinhoService } from '../services/carrinho.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],      
  templateUrl: 'header.html',
  styleUrls: ['header.css']
})
export class Header {
  carrinhoQtd = 0;
  menuAberto = false;
  usuario: any = null;
  termoBusca = '';                                        

  constructor(
    private carrinhoService: CarrinhoService,
    private auth: AuthService,
    private router: Router
  ) {
    this.carrinhoService.carrinho$.subscribe(produtos => {
      this.carrinhoQtd = produtos.reduce((sum, p) => sum + p.quantidade, 0);
    });

    this.usuario = this.auth.getUsuarioLogado();
  }

  alternarMenu() {
    this.menuAberto = !this.menuAberto;
  }

  sair() {
    this.auth.logout();
    this.menuAberto = false;
    this.router.navigate(['/login']);
  }

  irPara(caminho: string) {
    this.menuAberto = false;
    this.router.navigate([caminho]);
  }

  irParaInicio() {
    this.router.navigate(['/produtos']);
  }

  
  buscar() {
    const termo = this.termoBusca.trim();

    if (!termo) {
      
      this.router.navigate(['/produtos']);
      return;
    }

    
    this.router.navigate(['/produtos'], {
      queryParams: { q: termo }
    });
  }
}