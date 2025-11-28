import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProdutosService } from '../services/produtos.service';
import { ActivatedRoute } from '@angular/router';
import { CarrinhoService } from '../services/carrinho.service';

@Component({
  selector: 'app-produtos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: 'produtos.html',
  styleUrls: ['produtos.css']
})
export class ProdutosComponent implements OnInit {

  produtos: any[] = [];

  
  @ViewChild('scrollContainer', { read: ElementRef })
  scrollContainer!: ElementRef<HTMLDivElement>;

  constructor(
    private produtosService: ProdutosService,
    private route: ActivatedRoute,
    private carrinhoService: CarrinhoService
  ) {}

  ngOnInit(): void {
    
    this.route.queryParams.subscribe(params => {
      const termo = params['q'];

      if (termo) {
        this.produtosService.buscar(termo).subscribe(p => this.produtos = p);
      } else {
        this.produtosService.getProdutos().subscribe(p => this.produtos = p);
      }
    });
  }

  
  adicionarAoCarrinho(produto: any) {
    this.carrinhoService.adicionarProduto(produto);
  }

  
  scrollLeft() {
    if (this.scrollContainer) {
      this.scrollContainer.nativeElement.scrollBy({
        left: -300,
        behavior: 'smooth'
      });
    }
  }

  
  scrollRight() {
    if (this.scrollContainer) {
      this.scrollContainer.nativeElement.scrollBy({
        left: 300,
        behavior: 'smooth'
      });
    }
  }
}