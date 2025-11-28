import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  modo: 'login' | 'cadastro' = 'login';
  usuario = { nome: '', email: '', senha: '' };
  loading = false;
  erro = '';

  constructor(private auth: AuthService, private router: Router) {}

  alternarModo() {
    this.modo = this.modo === 'login' ? 'cadastro' : 'login';
    this.erro = '';
  }

  enviar() {
    this.loading = true;
    this.erro = '';

    if (this.modo === 'login') {
      
      this.auth.login(this.usuario.email, this.usuario.senha).subscribe({
        next: (res) => {
          this.loading = false;

          if (res.sucesso && res.usuario && res.token) {
            
            this.auth.salvarSessao(res.usuario, res.token);
            
            this.router.navigate(['/produtos']);
          } else {
            this.erro = 'Email ou senha incorretos';
          }
        },
        error: (err) => {
          this.loading = false;
          this.erro = err.error?.erro || 'Erro ao fazer login';
        }
      });
    } else {
      
      this.auth.cadastrar(this.usuario).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.sucesso) {
            alert('Usuário cadastrado com sucesso!');
            this.modo = 'login';
          } else {
            this.erro = res.erro || 'Erro ao cadastrar usuário';
          }
        },
        error: (err) => {
          this.loading = false;
          this.erro = err.error?.erro || 'Erro de conexão';
        }
      });
    }
  }
}
