import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BookService {
  private readonly baseUrl = 'https://openlibrary.org';

  constructor(private readonly http: HttpClient) {}

  getBooks(): Observable<any> {
		return this.http.get<any>(`${this.baseUrl}/subjects/computers.json`);
  }

  getBooksList(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/subjects/computers.json`);
  }

  getBookById(id: string): Observable<any> {
    const workId = this.normalizeWorkId(id);
    return this.http.get<any>(`${this.baseUrl}/works/${workId}.json`);
  }

  searchBooksByTitle(title: string): Observable<any> {
    const normalizedTitle = (title ?? '').trim().toLowerCase();
    if (!normalizedTitle) {
      return this.getBooks();
    }

		return this.getBooks().pipe(
			map((response) => response?.works ?? []),
			map((works: any[]) =>
				(works ?? []).filter((work) =>
					String(work?.title ?? '').toLowerCase().includes(normalizedTitle)
				)
			)
		);
  }

  searchBooksByEditionYear(year: number | string): Observable<any> {
    const yearNumber = Number(year);
    if (!Number.isFinite(yearNumber)) {
      return this.getBooks();
    }

		return this.getBooks().pipe(
			map((response) => response?.works ?? []),
			map((works: any[]) =>
				(works ?? []).filter(
					(work) => Number(work?.first_publish_year) === yearNumber
				)
			)
		);
  }

  searchApi(params: { title?: string; year?: number | string; limit?: number } = {}): Observable<any> {
    let httpParams = new HttpParams();

    if (params.title?.trim()) {
      httpParams = httpParams.set('title', params.title.trim());
    }
    if (params.year !== undefined && params.year !== null && String(params.year).trim()) {
      httpParams = httpParams.set('first_publish_year', String(params.year).trim());
    }
    if (params.limit !== undefined && params.limit !== null) {
      httpParams = httpParams.set('limit', String(params.limit));
    }

    return this.http
      .get<any>(`${this.baseUrl}/search.json`, { params: httpParams })
      .pipe(map((response) => response?.docs ?? []));
  }

  private normalizeWorkId(id: string): string {
    const raw = (id ?? '').trim();
    if (!raw) {
      throw new Error('Book id is required');
    }

    return raw
      .replace(/^https?:\/\/openlibrary\.org\//i, '')
      .replace(/^\/?works\//i, '')
      .replace(/\.json$/i, '');
  }
}
