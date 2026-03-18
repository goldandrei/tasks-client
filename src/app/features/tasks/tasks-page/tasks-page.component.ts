import { Component, inject, OnInit, signal } from '@angular/core';
import { Task, TaskFormValue } from '../../../core/models/task.model';
import { TaskFormComponent } from '../task-form/task-form.component';
import { TaskListComponent } from '../task-list/task-list.component';
import { TasksApiService } from '../../../core/services/tasks-api.service';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-tasks-page',
  imports: [TaskFormComponent, TaskListComponent, CommonModule],
  templateUrl: './tasks-page.component.html',
  styleUrl: './tasks-page.component.scss',
})
export class TasksPageComponent implements OnInit {
  readonly formResetCounter = signal(0);
  private readonly tasksApiService = inject(TasksApiService);

  readonly tasks = signal<Task[]>([]);
  readonly selectedTask = signal<Task | null>(null);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.tasksApiService
      .getTasks()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (tasks) => {
          this.tasks.set(tasks);
          this.isLoading.set(false);
        },
        error: () => {
          this.errorMessage.set('Failed to load tasks. Please try again.');
          this.isLoading.set(false);
        },
      });
  }

  onEdit(task: Task): void {
    if (this.isSaving()) {
      return;
    }
    this.selectedTask.set(task);
  }

  clearSelectedTask(): void {
    if (this.isSaving()) {
      return;
    }
    this.selectedTask.set(null);
  }

  onSave(taskFormValue: TaskFormValue): void {
    if (this.isSaving()) {
      return;
    }
    const taskBeingEdited = this.selectedTask();
    this.errorMessage.set(null);
    this.isSaving.set(true);
    if (taskBeingEdited) {
      this.tasksApiService
        .updateTask(taskBeingEdited.id, taskFormValue)
        .pipe(finalize(() => this.isSaving.set(false)))
        .subscribe({
          next: (updatedTask) => {
            this.tasks.update((currentTasks) =>
              currentTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
            );
            this.selectedTask.set(null);
          },
          error: () => {
            this.errorMessage.set('Failed to update task. Please try again.');
          },
        });
      return;
    }
    this.tasksApiService
      .createTask(taskFormValue)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: (createdTask) => {
          this.tasks.update((currentTasks) => [...currentTasks, createdTask]);
          this.formResetCounter.update((value) => value + 1);
        },
        error: () => {
          this.errorMessage.set('Failed to create task. Please try again.');
        },
      });
  }

  onDelete(taskId: number): void {
    this.errorMessage.set(null);
    this.tasksApiService.deleteTask(taskId).subscribe({
      next: () => {
        this.tasks.update((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
        if (this.selectedTask()?.id === taskId) {
          this.selectedTask.set(null);
        }
      },
      error: () => {
        this.errorMessage.set('Failed to delete task. Please try again.');
      },
    });
  }
}
