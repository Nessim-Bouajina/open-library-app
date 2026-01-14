import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookService } from '../../services/book-service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-book-details',
  imports: [CommonModule],
  templateUrl: './book-details.html',
  styleUrls: ['./book-details.css'],
})
export class BookDetails implements OnInit {
	bookId = '';
  book: any = null;
  isLoading = false;
  errorMessage = '';
  wishListMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly bookService: BookService,
		private readonly wishlist: WishlistService
  ) {}

  ngOnInit(): void {
    this.bookId = this.route.snapshot.paramMap.get('id') ?? '';
    if (!this.bookId) {
      this.errorMessage = 'Identifiant du livre manquant.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

		this.bookService.getBookById(this.bookId).subscribe(
			(data) => {
				this.book = data;
				this.isLoading = false;
        this.wishListMessage = '';
			},
			() => {
				this.errorMessage =
					"Impossible de charger les détails du livre pour l'instant.";
				this.isLoading = false;
			}
		);
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getCoverUrlFromWork(): string {
    const coverId = this.book?.covers?.[0];
    return coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
      : '';
  }

  getSubtitleText(): string {
    return String(this.book?.subtitle ?? '').trim();
  }

  getEditionYear(): string {
    const raw =
      this.book?.first_publish_date ?? this.book?.created?.value ?? '';
    const match = String(raw).match(/(\d{4})/);
    return match?.[1] ?? '';
  }

  isInWishList(): boolean {
    return !!this.bookId && this.wishlist.has(this.bookId);
  }

  addToWishList(): void {
    if (!this.bookId || !this.book) return;
    const coverId = this.book?.covers?.[0];
    this.wishlist.add({
      id: this.bookId,
      title: String(this.book?.title ?? '').trim() || 'Sans titre',
      year: this.getEditionYear() || undefined,
      coverId: coverId !== undefined ? Number(coverId) : undefined,
    });
    this.wishListMessage = 'Ajouté à la WishList.';
  }

  removeFromWishList(): void {
    if (!this.bookId) return;
    this.wishlist.remove(this.bookId);
    this.wishListMessage = 'Retiré de la WishList.';
  }

  getDescriptionText(): string {
    const desc = this.book?.description;
    if (!desc) return '';
    if (typeof desc === 'string') return desc;
    return String(desc?.value ?? '');
  }
}
