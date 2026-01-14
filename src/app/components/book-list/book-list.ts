import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, finalize, takeUntil } from 'rxjs';
import { BookService } from '../../services/book-service';
import { SearchStateService } from '../../services/search-state.service';

@Component({
  selector: 'app-book-list',
  imports: [CommonModule],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class BookList implements OnInit, OnDestroy {
  booksList: any[] = [];
  private allBooks: any[] = [];
  isLoading = false;
  errorMessage = '';
  private readonly destroyed$ = new Subject<void>();

  constructor(
    private readonly bookService: BookService,
    private readonly router: Router,
    private readonly searchState: SearchStateService
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.bookService
      .getBooksList()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(
        (data) => {
          this.allBooks = data?.works ?? [];
          this.booksList = this.allBooks;
        },
        () => {
          this.errorMessage =
            "Impossible de charger la liste des livres pour l'instant.";
        }
      );

    this.searchState.filters$
      .pipe(
        debounceTime(150),
        distinctUntilChanged(
          (a, b) => a.title === b.title && a.year === b.year
        ),
        takeUntil(this.destroyed$)
      )
      .subscribe((filters) => {
        this.applyFilters(filters.title, filters.year);
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  private applyFilters(title: string, year: string): void {
    const normalizedTitle = String(title ?? '').trim().toLowerCase();
    const yearText = String(year ?? '').trim();
    const filterByYear = yearText.length > 0;

    this.booksList = (this.allBooks ?? []).filter((book) => {
      const matchesTitle = !normalizedTitle
        ? true
        : String(book?.title ?? '').toLowerCase().includes(normalizedTitle);

      const matchesYear = !filterByYear
        ? true
        : String(book?.first_publish_year ?? '').startsWith(yearText);

      return matchesTitle && matchesYear;
    });
  }

  getCoverUrl(coverId: number | string): string {
    return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
  }

  openDetails(book: any): void {
    const id = this.extractWorkId(book?.key ?? '');
    if (!id) return;
    this.router.navigate(['/books', id]);
  }

  private extractWorkId(input: string): string {
    const raw = String(input ?? '').trim();
    if (!raw) return '';

    return raw
      .replace(/^https?:\/\/openlibrary\.org\//i, '')
      .replace(/^\/?works\//i, '')
      .replace(/\.json$/i, '');
  }
}
