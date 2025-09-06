import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Select } from './select/select';
import { Visitor } from './visitor/visitor';
import { Logout } from './logout/logout';
import { ProtectedLayout } from './protected-layout';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  {
    path: '',
    component: ProtectedLayout,
    children: [
      { path: 'select', component: Select },
      { path: 'visitor', component: Visitor },
      { path: 'logout', component: Logout },
    ]
  }
];
