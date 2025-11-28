import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarrinhoService } from '../services/carrinho.service';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';   

@Component({
  selector: 'app-carrinho',
  standalone: true,
  imports: [CommonModule],
  templateUrl: 'carrinho.html',
  styleUrls: ['carrinho.css'],
})
export class CarrinhoComponent {
  carrinho$: Observable<any[]>;

  constructor(
    private carrinhoService: CarrinhoService,
    private router: Router               
  ) {
    this.carrinho$ = this.carrinhoService.carrinho$;
  }

  aumentar(id: number) {
    this.carrinhoService.atualizarQuantidade(id, 1);
  }

  diminuir(id: number) {
    this.carrinhoService.atualizarQuantidade(id, -1);
  }

  remover(id: number) {
    this.carrinhoService.removerProduto(id);
  }

  getTotal(): number {
    return this.carrinhoService.getTotal();
  }

  
  voltar() {
    this.router.navigate(['/produtos']);   
  }
}