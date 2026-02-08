import { Component ,Input,Output,EventEmitter} from '@angular/core';
// import { EventEmitter } from 'stream';

@Component({
  selector: 'app-ui-card',
  imports: [],
  templateUrl: './ui-card.component.html',
  styleUrls: ['./ui-card.component.css']
})
export class UiCardComponent {
@Input() clickable=false;
@Output() onCardClick=new EventEmitter<void>();
}
