import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Task, TaskFormValue } from '../models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TasksApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5220/tasks';

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.baseUrl);
  }
  createTask(task: TaskFormValue): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, task);
  }
  updateTask(id: number, task: TaskFormValue): Observable<Task> {
    return this.http.put<Task>(`${this.baseUrl}/${id}`, task);
  }
  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
