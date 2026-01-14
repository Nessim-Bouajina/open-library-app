import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface WishListItem {
	id: string;
	title: string;
	year?: string;
	coverId?: number;
}

@Injectable({
	providedIn: 'root',
})
export class WishlistService {
	private readonly storageKey = 'open-library:wishlist';
	private readonly itemsSubject = new BehaviorSubject<WishListItem[]>(
		this.loadFromStorage()
	);

	readonly items$: Observable<WishListItem[]> = this.itemsSubject.asObservable();

	getItemsSnapshot(): WishListItem[] {
		return this.itemsSubject.value;
	}

	has(id: string): boolean {
		const normalizedId = this.normalizeId(id);
		return this.itemsSubject.value.some((x) => x.id === normalizedId);
	}

	add(item: WishListItem): void {
		const normalizedId = this.normalizeId(item?.id);
		if (!normalizedId) return;

		if (this.has(normalizedId)) return;

		const next: WishListItem[] = [
			{ ...item, id: normalizedId },
			...this.itemsSubject.value,
		];
		this.itemsSubject.next(next);
		this.saveToStorage(next);
	}

	remove(id: string): void {
		const normalizedId = this.normalizeId(id);
		const next = this.itemsSubject.value.filter((x) => x.id !== normalizedId);
		this.itemsSubject.next(next);
		this.saveToStorage(next);
	}

	clear(): void {
		this.itemsSubject.next([]);
		this.saveToStorage([]);
	}

	private normalizeId(id: string): string {
		return String(id ?? '')
			.trim()
			.replace(/^https?:\/\/openlibrary\.org\//i, '')
			.replace(/^\/?works\//i, '')
			.replace(/\.json$/i, '');
	}

	private loadFromStorage(): WishListItem[] {
		try {
			const raw = localStorage.getItem(this.storageKey);
			if (!raw) return [];
			const parsed = JSON.parse(raw);
			if (!Array.isArray(parsed)) return [];
			return parsed
				.map((x) => ({
					id: this.normalizeId(x?.id),
					title: String(x?.title ?? ''),
					year: x?.year !== undefined ? String(x.year) : undefined,
					coverId:
						x?.coverId !== undefined && x?.coverId !== null
							? Number(x.coverId)
							: undefined,
				}))
				.filter((x) => !!x.id && !!x.title);
		} catch {
			return [];
		}
	}

	private saveToStorage(items: WishListItem[]): void {
		try {
			localStorage.setItem(this.storageKey, JSON.stringify(items));
		} catch {
		}
	}
}
