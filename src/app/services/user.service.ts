import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

interface User {
  id: number;
  name: string;
  email: string;
}

interface SessionData {
  user: User;
  loginTime: string;
  expiryTime: number; // milliseconds since epoch
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private baseUrl = 'http://localhost:3000/api';
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;
  private sessionCheckInterval: any;

  constructor(private http: HttpClient, private router: Router) {
    const storedSession = this.getStoredSession();
    this.currentUserSubject = new BehaviorSubject<User | null>(storedSession ? storedSession.user : null);
    this.currentUser = this.currentUserSubject.asObservable();
    
    // Start session monitoring if user is logged in
    if (storedSession) {
      this.startSessionMonitoring();
    }
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  // Register a new user
  registerUser(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, userData, { withCredentials: true }).pipe(
      tap((response: any) => {
        if (response.user) {
          const sessionData: SessionData = {
            user: response.user,
            loginTime: new Date().toISOString(),
            expiryTime: Date.now() + (response.sessionExpiry || 3600000) // 1 hour default
          };
          this.setSession(sessionData);
          this.currentUserSubject.next(response.user);
          this.startSessionMonitoring();
        }
      })
    );
  }

  // Login user
  loginUser(credentials: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, credentials, { withCredentials: true }).pipe(
      tap((response: any) => {
        if (response.user) {
          const sessionData: SessionData = {
            user: response.user,
            loginTime: new Date().toISOString(),
            expiryTime: Date.now() + (response.sessionExpiry || 3600000) // 1 hour default
          };
          this.setSession(sessionData);
          this.currentUserSubject.next(response.user);
          this.startSessionMonitoring();
        }
      })
    );
  }

  // Logout user
  logoutUser(): Observable<any> {
    return this.http.post(`${this.baseUrl}/logout`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.clearSession();
      })
    );
  }

  // Check session validity
  checkSession(): Observable<any> {
    return this.http.get(`${this.baseUrl}/session`, { withCredentials: true }).pipe(
      tap((response: any) => {
        if (response.authenticated && response.user) {
          const sessionData: SessionData = {
            user: response.user,
            loginTime: response.loginTime,
            expiryTime: Date.now() + (response.expiresIn || 3600000)
          };
          this.setSession(sessionData);
          this.currentUserSubject.next(response.user);
        } else {
          this.clearSession();
        }
      })
    );
  }

  // Get all users
  getAllUsers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/users`, { withCredentials: true });
  }

  // Get user by ID
  getUserById(userId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/${userId}`, { withCredentials: true });
  }

  // Update user profile
  updateUser(userId: number, userData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/users/${userId}`, userData, { withCredentials: true });
  }

  // Health check
  checkHealth(): Observable<any> {
    return this.http.get(`${this.baseUrl}/health`);
  }

  // Session management methods
  private setSession(sessionData: SessionData): void {
    localStorage.setItem('session', JSON.stringify(sessionData));
  }

  private getStoredSession(): SessionData | null {
    const sessionStr = localStorage.getItem('session');
    if (!sessionStr) return null;
    
    try {
      const session: SessionData = JSON.parse(sessionStr);
      // Check if session has expired
      if (Date.now() > session.expiryTime) {
        this.clearSession();
        return null;
      }
      return session;
    } catch (e) {
      this.clearSession();
      return null;
    }
  }

  private clearSession(): void {
    localStorage.removeItem('session');
    this.currentUserSubject.next(null);
    this.stopSessionMonitoring();
  }

  // Check if user is logged in
  isLoggedIn(): boolean {
    const session = this.getStoredSession();
    return session !== null && Date.now() < session.expiryTime;
  }

  // Get time until session expires (in milliseconds)
  getTimeUntilExpiry(): number {
    const session = this.getStoredSession();
    if (!session) return 0;
    return Math.max(0, session.expiryTime - Date.now());
  }

  // Start monitoring session expiry
  private startSessionMonitoring(): void {
    this.stopSessionMonitoring(); // Clear any existing interval
    
    // Check session every minute
    this.sessionCheckInterval = setInterval(() => {
      const session = this.getStoredSession();
      if (!session) {
        this.handleSessionExpiry();
      } else {
        const timeLeft = session.expiryTime - Date.now();
        // Warn user 5 minutes before expiry
        if (timeLeft < 5 * 60 * 1000 && timeLeft > 0) {
          console.warn(`Session will expire in ${Math.round(timeLeft / 60000)} minutes`);
        }
      }
    }, 60000); // Check every minute
  }

  private stopSessionMonitoring(): void {
    if (this.sessionCheckInterval) {
      clearInterval(this.sessionCheckInterval);
      this.sessionCheckInterval = null;
    }
  }

  private handleSessionExpiry(): void {
    this.clearSession();
    alert('Your session has expired. Please login again.');
    this.router.navigate(['/login']);
  }
}
