import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthGuard } from '../services/auth.guard';

@Component({
  selector: 'app-select',
  imports: [CommonModule, FormsModule],
  templateUrl: './select.html',
  styleUrl: './select.css'
})
export class Select {
  options = [
    { name: 'Visitor', enabled: true },
    { name: 'Application 1', enabled: false },
    { name: 'Application 2', enabled: false }
  ];

  constructor(private router: Router) {}

  selectOption(option: any) {
    if (option.enabled) {
      if (option.name === 'Visitor') {
        this.router.navigate(['/visitor']);
      }
    }
  }
}
