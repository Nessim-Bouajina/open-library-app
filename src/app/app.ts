import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HeadBar } from "./components/head-bar/head-bar";
import { SearchBar } from "./components/search-bar/search-bar";

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, HeadBar, SearchBar],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  protected readonly title = signal('open-library-app');

	constructor(public readonly router: Router) {}

	shouldShowSearchBar(): boolean {
    return this.router.url === '/';
	}
}
