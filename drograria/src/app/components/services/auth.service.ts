import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {

  
  private apiAuth = 'http://localhost:4000';

  constructor(private http: HttpClient) {}

  
  login(email: string, senha: string): Observable<any> {
    return this.http.post(`${this.apiAuth}/login`, { email, senha });
  }

  
  cadastrar(usuario: any): Observable<any> {
    return this.http.post(`${this.apiAuth}/register`, usuario);
  }

 
  logout() {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
  }

  
  salvarSessao(usuario: any, token: string) {
    localStorage.setItem('usuario', JSON.stringify(usuario));
    localStorage.setItem('token', token);
  }

  
  getUsuarioLogado() {
    const data = localStorage.getItem('usuario');
    return data ? JSON.parse(data) : null;
  }

  
  getToken() {
    return localStorage.getItem('token');
  }
}
