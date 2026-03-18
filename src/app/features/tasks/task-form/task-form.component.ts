import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskFormValue } from '../../../core/models/task.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-task-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.scss',
})
export class TaskFormComponent implements OnChanges {
  private readonly formBuilder = inject(FormBuilder);

  @Input() resetTrigger = 0;
  @Input() isSubmitting = false;
  @Input() task: Task | null = null;
  @Output() save = new EventEmitter<TaskFormValue>();
  @Output() cancel = new EventEmitter<void>();

  readonly form = this.formBuilder.group({
    title: ['', Validators.required],
    description: [''],
    priority: ['medium', Validators.required],
    dueDate: ['', Validators.required],
    status: ['pending', Validators.required],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if ('task' in changes) {
      if (this.task) {
        this.form.patchValue({
          title: this.task.title,
          description: this.task.description,
          priority: this.task.priority,
          dueDate: this.task.dueDate,
          status: this.task.status,
        });
      } else {
        this.resetForm();
      }
    }
    if ('resetTrigger' in changes && !changes['resetTrigger'].firstChange) {
      this.resetForm();
    }
  }

  get isEditMode(): boolean {
    return this.task !== null;
  }

  onSubmit(): void {
    if (this.isSubmitting) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.getRawValue() as TaskFormValue);
  }

  private resetForm(): void {
    this.form.reset({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      status: 'pending',
    });
  }

  onCancel(): void {
    if (this.isSubmitting) {
      return;
    }
    this.cancel.emit();
  }
}
