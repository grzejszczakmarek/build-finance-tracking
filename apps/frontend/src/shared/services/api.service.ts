import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  protected baseUrl = environment.apiUrl;

  constructor(protected http: HttpClient) {}

  private unwrap<T>(obs: Observable<any>): Observable<T> {
    return obs.pipe(
      map(response => {
        if (response && 'data' in response && 'success' in response) {
          return response.data as T;
        }
        return response as T;
      }),
      catchError(this.handleError)
    );
  }

  get<T>(endpoint: string): Observable<T> {
    return this.unwrap<T>(this.http.get(`${this.baseUrl}${endpoint}`));
  }

  post<T>(endpoint: string, body?: any): Observable<T> {
    return this.unwrap<T>(this.http.post(`${this.baseUrl}${endpoint}`, body));
  }

  put<T>(endpoint: string, body?: any): Observable<T> {
    return this.unwrap<T>(this.http.put(`${this.baseUrl}${endpoint}`, body));
  }

  patch<T>(endpoint: string, body?: any): Observable<T> {
    return this.unwrap<T>(this.http.patch(`${this.baseUrl}${endpoint}`, body));
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.unwrap<T>(this.http.delete(`${this.baseUrl}${endpoint}`));
  }

  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      const body = error.error;
      errorMessage = body?.message || body?.error?.message || `Server returned code ${error.status}: ${error.statusText}`;
    }

    console.error(errorMessage, error);
    return throwError(() => ({
      status: error.status,
      message: errorMessage,
      error: error.error
    }));
  };
}
