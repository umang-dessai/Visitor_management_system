import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { VisitorService } from '../services/visitor';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthGuard } from '../services/auth.guard';

@Component({
  selector: 'app-visitor',
  imports: [CommonModule, FormsModule],
  templateUrl: './visitor.html',
  styleUrl: './visitor.css'
})
export class Visitor {
  form = {
    mobile: '',
    name: '',
    fromLocation: '',
    officerToMeet: '',
    purpose: '',
    visitorCount: 1,
    lastVisit: ''
  };
  loading = false;
  error = '';

  constructor(private visitorService: VisitorService, private router: Router) {}

  inPunch() {
    this.loading = true;
    this.error = '';
    this.visitorService.addVisitor(this.form).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/logout']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Failed to create visitor entry. Please try again.';
      }
    });
  }
}
