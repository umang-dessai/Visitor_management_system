import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { VisitorService } from '../services/visitor';
import { AuthService } from '../services/auth';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
// @ts-ignore
import html2canvas from 'html2canvas';
// @ts-ignore
import jsPDF from 'jspdf';
import { AuthGuard } from '../services/auth.guard';

@Component({
  selector: 'app-logout',
  imports: [CommonModule, FormsModule],
  templateUrl: './logout.html',
  styleUrl: './logout.css'
})
export class Logout implements OnInit {
  visitors: any[] = [];
  selectedVisitor: any = null;
  loading = false;
  error = '';
  // Use local date for filtering to avoid UTC mismatch
  selectedDate: string = new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  isAdmin = false;
  showLoggedOutOnly = false;
  searchQuery = '';

  // Add User form state
  newUser = { username: '', password: '', role: 'user' };
  addUserLoading = false;
  addUserSuccess = '';
  addUserError = '';

  constructor(
    private visitorService: VisitorService,
    private auth: AuthService,
    private router: Router
  ) {
    // Detect if user is admin
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.isAdmin = user.role === 'admin';
      } catch (e) { this.isAdmin = false; }
    }
  }

  ngOnInit() {
    this.loadVisitors();
  }

  // Convert UTC date string to local date string (YYYY-MM-DD)
  getLocalDatePart(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  filteredVisitors(): any[] {
    if (!this.selectedDate && !this.showLoggedOutOnly && !this.searchQuery) return this.visitors;
    let selectedDateStr = this.selectedDate;
    if (selectedDateStr && typeof selectedDateStr !== 'string') {
      const d = new Date(selectedDateStr);
      selectedDateStr = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    const query = (this.searchQuery || '').toLowerCase();
    return this.visitors.filter((v: any) => {
      const visitorLocalDate = this.getLocalDatePart(v.date);
      const dateMatch = !this.selectedDate || visitorLocalDate === selectedDateStr;
      const loggedOutMatch = !this.showLoggedOutOnly || !!v.outTime;
      const searchMatch = !query ||
        (v.name && v.name.toLowerCase().includes(query)) ||
        (v.mobile && v.mobile.toLowerCase().includes(query)) ||
        (v.officerToMeet && v.officerToMeet.toLowerCase().includes(query));
      return dateMatch && loggedOutMatch && searchMatch;
    });
  }

  formatDate(dateStr: string): string {
    return this.getLocalDatePart(dateStr);
  }

  loadVisitors() {
    this.loading = true;
    this.visitorService.getVisitors().subscribe({
      next: (data) => {
        this.visitors = data.visitors || data;
        console.log('Loaded visitors:', this.visitors); // DEBUG: log visitor data
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Failed to load visitors.';
      }
    });
  }

  selectVisitor(visitor: any) {
    this.selectedVisitor = visitor;
  }

  logoutVisitor() {
    if (!this.selectedVisitor) return;
    this.loading = true;
    this.visitorService.logoutVisitor(this.selectedVisitor.id).subscribe({
      next: () => {
        this.loading = false;
        // Remove only the visitor from the list, do not log out the admin
        this.visitors = this.visitors.filter((v) => v.id !== this.selectedVisitor.id);
        this.selectedVisitor = null;
        // Optionally show a success message
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Failed to logout visitor.';
      }
    });
  }

  siteLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/']);
  }

  exportPDF() {
    const table = document.getElementById('visitor-table-pdf');
    if (!table) return;
    html2canvas(table).then((canvas: any) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'pt', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const y = 30;
      // Add logo
      const logo = new Image();
      logo.src = 'assets/hfcl-logo.png';
      logo.onload = function() {
        pdf.addImage(logo, 'PNG', 30, y, 60, 60);
        pdf.setFontSize(22);
        pdf.setTextColor(40, 40, 40);
        pdf.text('Visitor List', 110, y + 35);
        const today = new Date();
        const dateStr = today.getFullYear() + '-' + String(today.getMonth()+1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
        pdf.setFontSize(12);
        pdf.setTextColor(100, 100, 100);
        pdf.text('Exported: ' + dateStr, 110, y + 55);
        const imgWidth = pageWidth - 40;
        const imgHeight = canvas.height * imgWidth / canvas.width;
        pdf.addImage(imgData, 'PNG', 20, y + 70, imgWidth, imgHeight);
        pdf.save('visitor-list.pdf');
      };
    });
  }

  // Add User logic
  addUser() {
    this.addUserSuccess = '';
    this.addUserError = '';
    if (!this.newUser.username || !this.newUser.password || !this.newUser.role) {
      this.addUserError = 'All fields are required.';
      return;
    }
    this.addUserLoading = true;
    const token = localStorage.getItem('token');
    fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify(this.newUser)
    })
      .then(async (res) => {
        this.addUserLoading = false;
        if (res.ok) {
          // Try to parse JSON, but handle empty response
          let data: any = {};
          try { data = await res.json(); } catch (e) {}
          this.addUserSuccess = (data && typeof data.message === 'string') ? data.message : 'User added successfully!';
          this.newUser = { username: '', password: '', role: 'user' };
        } else {
          let data: any = {};
          try { data = await res.json(); } catch (e) {}
          this.addUserError = (data && typeof data.message === 'string') ? data.message : 'Failed to add user.';
        }
      })
      .catch(() => {
        this.addUserLoading = false;
        this.addUserError = 'Failed to add user.';
      });
  }
}
