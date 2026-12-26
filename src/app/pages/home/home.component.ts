import { Component, OnInit, AfterViewInit, Input, PLATFORM_ID, Inject, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Categories } from '../../model/Categories';
import { ProductService } from '../../services/product.service';
import { Product } from '../../model/Product';
import { CartService } from '../../services/cart.service';

declare var $: any;
declare var Swiper: any;

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, AfterViewInit {

  // categoryList : Categories[] = [ {categoryName : "Oat Meal", categoryImg : "OatsMeal.png"},
  //                                 {categoryName : "Vegetable Oil", categoryImg : "VegetableOil.png"},
  //                                 {categoryName : "Eucalyptus Oil", categoryImg : "EucalyptusOil.png"}
  // ]

   categoryList : Categories[] = [];
   productCategoryList : Categories[] = [];
   productList : Product[] = [];
   dealsOfTheDay : Product[] = [];
   topRatedProducts : Product[] = [];
   bestSellers : Product[] = [];
   selectedCategory: string = 'Educational Books';
   private carouselInitialized: boolean = false;
   bannerSlides: number[] = [1, 2, 3,4]; // Add more numbers as you add more banner images (e.g., [1, 2, 3, 4, ...])

  constructor(
    private productService : ProductService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private cdr: ChangeDetectorRef,
    private cartService: CartService,
    private router: Router
  ) { 

  }

ngOnInit(): void {
  this.LoadCategories();
  this.LoadProductCategories();
  this.LoadProductsByCategory(this.selectedCategory);
  this.LoadDealsOfTheDay();
  this.LoadTopRatedProducts();
  this.LoadBestSellers();
}

ngAfterViewInit(): void {
  // Only run on browser, not on server
  if (isPlatformBrowser(this.platformId)) {
    // Initialize biolife carousels after view is loaded
    setTimeout(() => {
      // Initialize all biolife-carousel elements
      if (typeof $ !== 'undefined' && $.fn && $.fn.biolife_init_carousel) {
        $('.biolife-carousel').biolife_init_carousel();
      }

      // Initialize Swiper carousel if exists
      if (typeof Swiper !== 'undefined') {
        const categoryCarousel = document.querySelector('.category-carousel');
        if (categoryCarousel) {
          new Swiper('.category-carousel', {
            slidesPerView: 6,
            spaceBetween: 30,
            navigation: {
              nextEl: '.category-carousel-next',
              prevEl: '.category-carousel-prev',
            },
            breakpoints: {
              320: {
                slidesPerView: 2,
                spaceBetween: 10
              },
              768: {
                slidesPerView: 4,
                spaceBetween: 20
              },
              1024: {
                slidesPerView: 6,
                spaceBetween: 30
              }
            }
          });
        }

        // Initialize brand carousel
        const brandCarousel = document.querySelector('.brand-carousel');
        if (brandCarousel) {
          new Swiper('.brand-carousel', {
            slidesPerView: 4,
            spaceBetween: 30,
            navigation: {
              nextEl: '.brand-carousel-next',
              prevEl: '.brand-carousel-prev',
            },
            breakpoints: {
              0: {
                slidesPerView: 1,
                spaceBetween: 10
              },
              768: {
                slidesPerView: 2,
                spaceBetween: 20
              },
              991: {
                slidesPerView: 3,
                spaceBetween: 20
              },
              1500: {
                slidesPerView: 4,
                spaceBetween: 30
              }
            }
          });
        }
      }

      // Initialize panel click handlers
      this.initPanelClicks();
    }, 300);
  }
}

private initPanelClicks(): void {
  // Only run on browser
  if (isPlatformBrowser(this.platformId)) {
    const panels = document.querySelectorAll('.home-panels .panel');
    
    panels.forEach((panel) => {
      panel.addEventListener('click', () => {
        // Remove active class from all panels
        panels.forEach(p => p.classList.remove('active'));
        // Add active class to clicked panel
        panel.classList.add('active');
      });
    });
  }
}

private LoadCategories(){
 this.productService.GetAllCategories().subscribe(data=> {
  this.categoryList = data;
 });
}

private LoadProductCategories(){
 this.productService.GetProductCategories().subscribe(data=> {
  this.productCategoryList = data;
 });
}

private LoadDealsOfTheDay(){
  this.productService.getDealsOfTheDay(10).subscribe(data=> {
    this.dealsOfTheDay = data;
    console.log('Deals of the day loaded:', data.length);
    
    // Reinitialize carousel after data loads
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        if (typeof (window as any).biolife_init_carousel === 'function') {
          (window as any).biolife_init_carousel();
        }
      }, 100);
    }
  });
}

private LoadTopRatedProducts(){
  this.productService.getTopRatedProducts(10).subscribe(data=> {
    this.topRatedProducts = data;
    console.log('Top rated products loaded:', data.length);
    
    // Reinitialize carousel after data loads
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        if (typeof (window as any).biolife_init_carousel === 'function') {
          (window as any).biolife_init_carousel();
        }
      }, 100);
    }
  });
}

private LoadBestSellers(){
  this.productService.GetBestSellers(10).subscribe(data=> {
    this.bestSellers = data;
    console.log('Best sellers loaded:', data.length);
    
    // Reinitialize carousel after data loads
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        if (typeof (window as any).biolife_init_carousel === 'function') {
          (window as any).biolife_init_carousel();
        }
      }, 100);
    }
  });
}

LoadProductsByCategory(category: string){
  this.selectedCategory = category;
  console.log('Loading products for category:', category);
  
  // Destroy carousel before loading new data
  if (isPlatformBrowser(this.platformId)) {
    const $carousel = $('.product-tab .tab-contain .biolife-carousel');
    if ($carousel.length && $carousel.hasClass('slick-initialized')) {
      console.log('Destroying existing carousel');
      $carousel.slick('unslick');
    }
  }
  
  // Clear current products to force re-render
  this.productList = [];
  this.cdr.detectChanges();
  
  this.productService.GetProductsByCategory(category).subscribe(data=> {
    console.log('Products loaded for category:', category, 'Count:', data.length);
    
    // Set new products
    this.productList = data;
    
    // Force change detection
    this.cdr.detectChanges();
    
    // Reinitialize carousel after data loads and DOM updates
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        const $carousel = $('.product-tab .tab-contain .biolife-carousel');
        console.log('Reinitializing carousel, found elements:', $carousel.length);
        
        if ($carousel.length > 0 && !$carousel.hasClass('slick-initialized')) {
          // Get the data-slick configuration from the element
          const slickConfig = $carousel.attr('data-slick');
          if (slickConfig) {
            try {
              const config = JSON.parse(slickConfig);
              console.log('Initializing with config:', config);
              $carousel.slick(config);
            } catch (e) {
              console.error('Error parsing slick config:', e);
              // Fallback initialization
              if (typeof (window as any).biolife_init_carousel === 'function') {
                (window as any).biolife_init_carousel();
              }
            }
          } else {
            // Fallback initialization
            if (typeof (window as any).biolife_init_carousel === 'function') {
              (window as any).biolife_init_carousel();
            }
          }
        }
      }, 200);
    }
  }, error => {
    console.error('Error loading products:', error);
  });
}

public calculateDiscount(price: number, discountPercentage: number): number {
  return price + (price * discountPercentage / 100);
}

public getStarRatingClass(rating: number): string {
  const percentage = (rating / 5) * 100;
  return `width-${Math.round(percentage / 10) * 10}percent`;
}

public viewProductDetails(product: Product): void {
  console.log('Navigating to product details:', product);
  this.router.navigate(['/product-details'], { state: { product: product } });
}

public addToCart(product: Product, event?: Event): void {
  if (event) {
    event.preventDefault();
  }
  console.log('Adding to cart:', product);
  this.cartService.addToCart(product, 1);
  // Optional: Show a success message or notification
  alert(`${product.title} has been added to your cart!`);
}

public viewAllBestSellers(): void {
  this.router.navigate(['/product'], { queryParams: { collection: 'bestSellers' } });
}

public onTopRatedWheel(event: WheelEvent): void {
  const container = event.currentTarget as HTMLElement | null;
  if (!container) {
    return;
  }

  const delta = event.deltaY;
  const isScrollingDown = delta > 0;
  const isScrollingUp = delta < 0;
  const atTop = container.scrollTop <= 0;
  const atBottom = Math.ceil(container.scrollTop + container.clientHeight) >= container.scrollHeight;

  if ((isScrollingDown && !atBottom) || (isScrollingUp && !atTop)) {
    event.preventDefault();
    event.stopPropagation();
    container.scrollTop += delta;
  }
}

public getGreenShade(index: number): string {
  const greenShades = [
    '#e8f5e9', // Very light green
    '#c8e6c9', // Light green
    '#a5d6a7', // Medium light green
    '#81c784', // Medium green
    '#66bb6a', // Medium dark green
    '#4caf50', // Standard green
    '#43a047', // Dark green
    '#388e3c'  // Very dark green
  ];
  return greenShades[index % greenShades.length];
}

public trackByProductId(index: number, product: Product): any {
  return product.id || index;
}

}     
