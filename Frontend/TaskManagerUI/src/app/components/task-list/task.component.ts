import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { Task } from '../../models/task.model';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-task-list',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.scss'],
  standalone: false
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  taskForm: FormGroup;
  userRole: string | null = '';

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.userRole = this.authService.getRole();
    this.taskForm = this.fb.group({
      title: ['', [Validators.required]],
      description: ['']
    });
  }

  ngOnInit(): void {
    this.loadTasks();
  }

loadTasks() {
  this.taskService.getTasks().subscribe({
    next: (data) => {
      this.tasks = [...data];
      this.cdr.detectChanges(); 
    }
  });
}

onAddTask() {
  if (this.taskForm.valid) {
    const taskToSend = {
      title: this.taskForm.value.title,
      description: this.taskForm.value.description
    };

    this.taskService.createTask(taskToSend).subscribe({
      next: () => {
        this.loadTasks(); 
        this.taskForm.reset();
      },
      error: (err) => {
        console.error('Erro no POST:', err);
        alert('Erro 500: O servidor rejeitou os dados.');
      }
    });
  }
}

  onToggleStatus(task: Task) {
    const novoStatus = task.status === 2 ? 0 : 2;
    const updatedTask = { ...task, status: novoStatus };
    
    
    
    this.taskService.updateTask(task.id, updatedTask).subscribe({
      next: () => {
        task.status = novoStatus;
        this.loadTasks();
      },
      error: (err) => console.error('Erro ao mudar status:', err)
    });
  }

  onDelete(id: any) {
    if (confirm('Tens a certeza que queres apagar?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => {
          this.tasks = this.tasks.filter(t => t.id !== id);
          this.loadTasks();
        },
        error: (err) => console.error('Erro ao apagar:', err)
      });
    }
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToAdmin() {
    this.router.navigate(['/admin/users']);
  }
}

