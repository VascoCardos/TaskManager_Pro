import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { UserService } from '../../services/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss'],
  standalone: false
})
export class UserManagementComponent implements OnInit {
  users: any[] = [];
  
  newUserEmail = '';
  newUserPassword = '';
  newUserRole = 'member';

  constructor(
    private userService: UserService, 
    private router: Router,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar:', err)
    });
  }

  addUser() {
    if (!this.newUserEmail || !this.newUserPassword) {
      alert('Preenche o email e a password!');
      return;
    }

    const payload = { 
      email: this.newUserEmail, 
      password: this.newUserPassword, 
      role: this.newUserRole 
    };

    this.userService.createUser(payload).subscribe({
      next: () => {
        this.loadUsers();
        this.newUserEmail = '';
        this.newUserPassword = '';
        this.newUserRole = 'user';
        alert('Utilizador criado com sucesso!');
      },
      error: (err) => {
        console.error('Erro ao criar user:', err);
        alert('Erro ao criar utilizador. O email já pode existir.');
      }
    });
  }  

toggleRole(user: any) {
  const currentRole = (user.role || user.Role || '').toLowerCase();
  
  const newRole = currentRole === 'member' ? 'manager' : 'member';
  
  const userId = user.id || user.Id;

  this.userService.updateRole(userId, newRole).subscribe({
    next: () => {
      if (user.role !== undefined) user.role = newRole;
      if (user.Role !== undefined) user.Role = newRole;
      
      this.cdr.detectChanges();
    },
    error: (err) => console.error('Erro ao mudar role:', err)
  });
}

  onDelete(id: string) {
    if (confirm('Deseja mesmo remover este utilizador?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.users = this.users.filter(u => (u.id || u.Id) !== id);
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Erro ao apagar:', err)
      });
    }
  }  

  goBack() {
    this.router.navigate(['/tasks']);
  }
}