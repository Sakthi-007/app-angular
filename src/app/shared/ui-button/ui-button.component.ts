import { Component,Input,Output,EventEmitter } from '@angular/core';

@Component({
  selector: 'app-ui-button',
  imports: [],
  templateUrl: './ui-button.component.html',
  styleUrls: ['./ui-button.component.css']
})
export class UiButtonComponent {
@Input() type:'button' | 'submit' = 'button';
@Input() variant:'primary'| 'secondary'| 'danger' = 'primary';
@Input() disabled= false;
@Output() onClick= new EventEmitter<Event>();
}
