import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-wish-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './wish-list.html',
  styleUrls: ['./wish-list.css'],
})
export class WishList {
  constructor(public readonly wishlist: WishlistService) {}

  getCoverUrl(coverId?: number): string {
    return coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
      : '';
  }

  remove(id: string): void {
    this.wishlist.remove(id);
  }
}
