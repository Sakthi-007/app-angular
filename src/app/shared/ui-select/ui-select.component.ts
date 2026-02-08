import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ui-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ui-select-wrapper">
      <label *ngIf="label">{{ label }}</label>
      <select 
        [(ngModel)]="value"
        (ngModelChange)="onChange.emit($event)"
        [multiple]="multiple"
        class="ui-select">
        <option *ngFor="let option of options" [value]="option.value">
          {{ option.label }}
        </option>
      </select>
    </div>
  `,
  styleUrls: ['./ui-select.component.css']
})
export class UiSelectComponent {
  @Input() label = '';
  @Input() options: { label: string; value: any }[] = [];
  @Input() multiple = false;
  @Input() value: any;
  @Output() onChange = new EventEmitter<any>();
}