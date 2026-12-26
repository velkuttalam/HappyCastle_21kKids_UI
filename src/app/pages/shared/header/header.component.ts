import { Component, OnInit, AfterViewInit, OnDestroy, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { Categories } from '../../../model/Categories';
import { CartService, CartItem } from '../../../services/cart.service';
import { Observable, Subscription } from 'rxjs';

declare var $: any;

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit, AfterViewInit, OnDestroy {
  productCategories: Categories[] = [];
  cartItems$: Observable<CartItem[]>;
  cartCount: number = 0;
  cartTotal: number = 0;
  searchQuery: string = '';
  private cartSubscription!: Subscription;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private productService: ProductService,
    private cartService: CartService,
    private router: Router
  ) {
    this.cartItems$ = this.cartService.getCart();
  }

  ngOnInit(): void {
    this.loadProductCategories();
    this.subscribeToCart();
  }

  loadProductCategories(): void {
    this.productService.GetProductCategories().subscribe({
      next: (categories: Categories[]) => {
        this.productCategories = categories;
      },
      error: (error: any) => {
        console.error('Error loading product categories:', error);
      }
    });
  }

  private subscribeToCart(): void {
    this.cartSubscription = this.cartItems$.subscribe(items => {
      this.cartCount = this.cartService.getCartCount();
      this.cartTotal = this.cartService.getCartTotal();
      console.log('Cart updated - Count:', this.cartCount, 'Total:', this.cartTotal);
    });
  }

  ngOnDestroy(): void {
    if (this.cartSubscription) {
      this.cartSubscription.unsubscribe();
    }
  }

  removeFromCart(productId: number): void {
    this.cartService.removeFromCart(productId);
  }

  updateCartQuantity(productId: number, event: Event): void {
    const target = event.target as HTMLInputElement;
    const quantity = parseInt(target.value, 10);
    if (!isNaN(quantity) && quantity >= 0) {
      this.cartService.updateQuantity(productId, quantity);
    }
  }

  navigateToCategory(categoryName: string): void {
    console.log('Navigating to category:', categoryName);
    this.router.navigate(['/product'], {
      queryParams: {
        category: categoryName
      }
    });
  }

  onSearch(event: Event): void {
    event.preventDefault();
    if (this.searchQuery.trim()) {
      this.router.navigate(['/product'], {
        queryParams: {
          search: this.searchQuery.trim()
        }
      });
      this.searchQuery = ''; // Clear search after navigation
    }
  }

  ngAfterViewInit(): void {
    // Only run on browser, not on server
    if (isPlatformBrowser(this.platformId)) {
      // Initialize header components after view is loaded
      setTimeout(() => {
        this.initializeHeaderComponents();
      }, 200);
    }
  }

  private initializeHeaderComponents(): void {
    if (typeof $ === 'undefined') {
      return;
    }

    // Initialize vertical menu (All departments dropdown)
    const $vertical_menu = $('#header .vertical-category-block:not(.always)');
    if ($vertical_menu.length && $.fn.biolife_vertical_menu) {
      $vertical_menu.biolife_vertical_menu();
    }

    // Initialize select elements (nice-select)
    const $biolife_select = $('select:not(.hidden)');
    if ($biolife_select.length && $.fn.niceSelect) {
      $biolife_select.niceSelect();
    }

    // Initialize sticky header
    const $sticky_object = $('.biolife-sticky-object');
    if ($sticky_object.length && $.fn.biolife_sticky_header) {
      $sticky_object.biolife_sticky_header();
    }

    // Initialize mobile menu
    const $menu_mobile = $('.clone-main-menu');
    if ($menu_mobile.length && $.fn.biolife_menu_mobile) {
      $menu_mobile.biolife_menu_mobile();
    }

    // Initialize minicart scroll
    const $scroll_items = $('.biolife-cart-info .minicart-block ul.products');
    if ($scroll_items.length && $.fn.niceScroll) {
      $scroll_items.niceScroll();
    }

    // Initialize any carousels in the header
    const $biolife_slide = $('.biolife-carousel');
    if ($biolife_slide.length && $.fn.biolife_init_carousel) {
      $biolife_slide.biolife_init_carousel();
    }
  }
}
