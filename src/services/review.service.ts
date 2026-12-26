import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Review } from '../model/Product';

export interface ReviewSubmission {
  productId: number;
  rating: number;
  comment: string;
  reviewerName: string;
  reviewerEmail: string;
}

export interface ReviewPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  showAll: boolean;
}

export interface ReviewResponse {
  reviews: Review[];
  pagination: ReviewPagination;
  overallRating: number;
}

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly apiUrl = 'http://localhost:3000/api/reviews';

  constructor(private http: HttpClient) {}

  getReviews(productId: number, page = 1, pageSize = 5, showAll = false): Observable<ReviewResponse> {
    const params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize)
      .set('all', showAll);

    return this.http.get<ReviewResponse>(`${this.apiUrl}/${productId}`, { params });
  }

  insertReview(review: ReviewSubmission): Observable<{ message: string; review: Review }> {
    return this.http.post<{ message: string; review: Review }>(this.apiUrl, review);
  }
}
