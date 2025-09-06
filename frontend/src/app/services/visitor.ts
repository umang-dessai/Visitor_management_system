import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VisitorService {
  private apiBase = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  getVisitors(): Observable<any> {
    return this.http.get(`${this.apiBase}/visitors`, { headers: this.getAuthHeaders() });
  }

  addVisitor(visitor: any): Observable<any> {
    return this.http.post(`${this.apiBase}/visitors`, visitor, { headers: this.getAuthHeaders() });
  }

  logoutVisitor(visitorId: string): Observable<any> {
    return this.http.put(`${this.apiBase}/visitors/${visitorId}/logout`, {}, { headers: this.getAuthHeaders() });
  }
}
