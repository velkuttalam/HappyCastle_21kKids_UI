import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../model/Product';
import { CartService } from '../../services/cart.service';
import { ReviewService, ReviewSubmission } from '../../services/review.service';

declare var $: any;

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css'
})
export class ProductDetailsComponent implements OnInit, AfterViewInit {
  selectedProduct: Product | null = null;
  quantity: number = 1;
  maxQuantity: number = 20;
  minQuantity: number = 1;
  activeTab: string = 'tab_1st';
  reviewForm: ReviewSubmission = this.emptyReviewForm();
  reviewTotal = 0;
  overallRating = 0;
  reviewPage = 1;
  readonly reviewPageSize = 5;
  reviewTotalPages = 0;
  showAllReviews = false;
  reviewLoading = false;
  reviewSubmitting = false;
  reviewMessage = '';
  reviewError = '';

  constructor(
    private router: Router,
    private cartService: CartService,
    private reviewService: ReviewService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state) {
      this.selectedProduct = navigation.extras.state['product'];
    }
  }

  ngOnInit(): void {
    // If no product is passed, redirect to product list
    if (!this.selectedProduct) {
      this.router.navigate(['/product']);
      return;
    }

    this.loadReviews();
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId) || !this.selectedProduct?.images?.length) return;

    // The legacy carousel initializes on document ready, before Angular creates
    // this routed view. Initialize it once the *ngFor image elements exist.
    setTimeout(() => {
      if (typeof $ !== 'undefined' && $.fn?.biolife_init_carousel) {
        $('.sumary-product .biolife-carousel').biolife_init_carousel();
      }
    });
  }

  private emptyReviewForm(): ReviewSubmission {
    return { productId: 0, rating: 0, comment: '', reviewerName: '', reviewerEmail: '' };
  }

  selectRating(rating: number): void {
    this.reviewForm.rating = rating;
  }

  loadReviews(page = this.reviewPage, showAll = this.showAllReviews): void {
    if (!this.selectedProduct) return;

    this.reviewLoading = true;
    this.reviewError = '';
    this.reviewService.getReviews(this.selectedProduct.id, page, this.reviewPageSize, showAll).subscribe({
      next: (response) => {
        if (!this.selectedProduct) return;
        this.selectedProduct.reviews = response.reviews;
        this.selectedProduct.rating = response.overallRating;
        this.overallRating = response.overallRating;
        this.reviewTotal = response.pagination.total;
        this.reviewPage = response.pagination.page;
        this.reviewTotalPages = response.pagination.totalPages;
        this.showAllReviews = response.pagination.showAll;
        this.reviewLoading = false;
      },
      error: (error) => {
        this.reviewError = error.error?.message || 'Unable to load reviews.';
        this.reviewLoading = false;
      }
    });
  }

  submitReview(): void {
    if (!this.selectedProduct || this.reviewSubmitting || this.reviewForm.rating < 1) {
      this.reviewError = 'Please select a rating from 1 to 5.';
      return;
    }

    this.reviewSubmitting = true;
    this.reviewError = '';
    this.reviewMessage = '';
    const submission = { ...this.reviewForm, productId: this.selectedProduct.id };

    this.reviewService.insertReview(submission).subscribe({
      next: (response) => {
        this.reviewMessage = response.message;
        this.reviewForm = this.emptyReviewForm();
        this.reviewSubmitting = false;
        this.showAllReviews = false;
        this.loadReviews(1, false);
      },
      error: (error) => {
        this.reviewError = error.error?.message || 'Unable to submit the review.';
        this.reviewSubmitting = false;
      }
    });
  }

  goToReviewPage(page: number): void {
    if (page >= 1 && page <= this.reviewTotalPages && page !== this.reviewPage) {
      this.loadReviews(page, false);
    }
  }

  seeAllReviews(): void {
    this.loadReviews(1, true);
  }

  get reviewPages(): number[] {
    return Array.from({ length: this.reviewTotalPages }, (_, index) => index + 1);
  }

  get reviewRangeStart(): number {
    if (this.reviewTotal === 0) return 0;
    return this.showAllReviews ? 1 : ((this.reviewPage - 1) * this.reviewPageSize) + 1;
  }

  get reviewRangeEnd(): number {
    return this.showAllReviews
      ? this.reviewTotal
      : Math.min(this.reviewPage * this.reviewPageSize, this.reviewTotal);
  }

  isVideo(mediaUrl: string): boolean {
    return /\.mp4(?:[?#].*)?$/i.test(mediaUrl);
  }

  incrementQuantity(): void {
    if (this.quantity < this.maxQuantity) {
      this.quantity++;
    }
  }

  decrementQuantity(): void {
    if (this.quantity > this.minQuantity) {
      this.quantity--;
    }
  }

  onQuantityChange(event: any): void {
    const value = parseInt(event.target.value);
    if (!isNaN(value)) {
      if (value >= this.minQuantity && value <= this.maxQuantity) {
        this.quantity = value;
      } else if (value < this.minQuantity) {
        this.quantity = this.minQuantity;
      } else if (value > this.maxQuantity) {
        this.quantity = this.maxQuantity;
      }
    } else {
      this.quantity = this.minQuantity;
    }
  }

  getTotalPrice(): number {
    if (this.selectedProduct) {
      return this.selectedProduct.price * this.quantity;
    }
    return 0;
  }

  addToCart(): void {
    if (this.selectedProduct) {
      this.cartService.addToCart(this.selectedProduct, this.quantity);
      this.router.navigate(['/shoppingcart']);
    }
  }

  switchTab(tabId: string): void {
    this.activeTab = tabId;
  }
}
