import { Routes } from '@angular/router';
import { BookDetails } from './components/book-details/book-details';
import { BookList } from './components/book-list/book-list';
import { WishList } from './components/wish-list/wish-list';

export const routes: Routes = [
	{ path: '', component: BookList },
	{ path: 'books/:id', component: BookDetails },
	{ path: 'wishlist', component: WishList },
	{ path: '**', redirectTo: '' },
];
