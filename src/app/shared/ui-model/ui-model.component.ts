import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ui-model',
  imports: [CommonModule],
  templateUrl: './ui-model.component.html',
  styleUrl: './ui-model.component.css'
})
export class UiModelComponent {
 @Input() isOpen = false;
  @Input() title = '';
  @Output() onClose = new EventEmitter<void>();
}
