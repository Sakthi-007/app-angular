import { Component,Input } from '@angular/core';

@Component({
  selector: 'app-ui-tag',
  imports: [],
  templateUrl: './ui-tag.component.html',
  styleUrl: './ui-tag.component.css'
})
export class UiTagComponent {
@Input() text:string="";
}
