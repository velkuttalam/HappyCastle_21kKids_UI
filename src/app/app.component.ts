import { Component, OnInit } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { LoadingService } from './services/loading.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'HappyCastle_21kKids_UI';

  constructor(
    private router: Router,
    private loadingService: LoadingService
  ) {}

  get isLoading$() {
    return this.loadingService.loading$;
  }

  ngOnInit(): void {
    // Show loader on route navigation start
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.loadingService.show();
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Hide loader after a short delay to ensure smooth transition
        setTimeout(() => {
          this.loadingService.hide();
        }, 500);
      }
    });
  }
}
