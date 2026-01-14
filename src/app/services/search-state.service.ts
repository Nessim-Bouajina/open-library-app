import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface SearchFilters {
	title: string;
	year: string;
}

@Injectable({
	providedIn: 'root',
})
export class SearchStateService {
	private readonly filtersSubject = new BehaviorSubject<SearchFilters>({
		title: '',
		year: '',
	});

	readonly filters$: Observable<SearchFilters> = this.filtersSubject.asObservable();

	setTitle(title: string): void {
		const current = this.filtersSubject.value;
		this.filtersSubject.next({ ...current, title: title ?? '' });
	}

	setYear(year: string): void {
		const current = this.filtersSubject.value;
		this.filtersSubject.next({ ...current, year: year ?? '' });
	}

	reset(): void {
		this.filtersSubject.next({ title: '', year: '' });
	}
}
