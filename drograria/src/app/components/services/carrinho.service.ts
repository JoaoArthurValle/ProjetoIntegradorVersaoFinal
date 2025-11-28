import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CarrinhoService {

  
  private apiCatalog = 'http://localhost:5000';
  private apiUrl = `${this.apiCatalog}/carrinho`;

  private carrinho = new BehaviorSubject<any[]>([]);
  carrinho$ = this.carrinho.asObservable();

  constructor(private http: HttpClient) {
    this.atualizarCarrinho();
  }

  atualizarCarrinho() {
    this.http.get<any[]>(this.apiUrl).subscribe(c => this.carrinho.next(c));
  }

  adicionarProduto(produto: any) {
    this.http.post<any[]>(this.apiUrl, produto).pipe(
      tap(c => this.carrinho.next(c))
    ).subscribe();
  }

  atualizarQuantidade(id: number, delta: number) {
    this.http.put<any[]>(`${this.apiUrl}/${id}`, { delta }).pipe(
      tap(c => this.carrinho.next(c))
    ).subscribe();
  }

  removerProduto(id: number) {
    this.http.delete<any[]>(`${this.apiUrl}/${id}`).pipe(
      tap(c => this.carrinho.next(c))
    ).subscribe();
  }

  getTotal(): number {
    return this.carrinho.value.reduce(
      (t, p) => t + p.preco * p.quantidade,
      0
    );
  }
}
