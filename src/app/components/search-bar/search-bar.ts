import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SearchStateService } from '../../services/search-state.service';

@Component({
  selector: 'app-search-bar',
  imports: [CommonModule, FormsModule],
  templateUrl: './search-bar.html',
  styleUrls: ['./search-bar.css'],
})
export class SearchBar {
  title = '';
  year = '';

  constructor(private readonly searchState: SearchStateService) {}

  onTitleChange(value: string): void {
    this.title = value;
    this.searchState.setTitle(value);
  }

  onYearChange(value: string | number | null): void {
	const yearText = value === null || value === undefined ? '' : String(value);
    this.year = yearText;
    this.searchState.setYear(yearText);
  }

  reset(): void {
    this.title = '';
    this.year = '';
    this.searchState.reset();
  }
}
