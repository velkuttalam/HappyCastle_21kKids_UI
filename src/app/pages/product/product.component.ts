import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Categories } from '../../model/Categories';
import { Product } from '../../model/Product';

interface FilterState {
  age?: string;
  gender?: string;
  categories: string[];
  minPrice?: number;
  maxPrice?: number;
  curatedCollection?: string;
  tags: string[];
  searchQuery?: string;
}

@Component({
  selector: 'app-product',
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent implements OnInit {
  productCategories: Categories[] = [];
  productTags: string[] = [];
  allProducts: Product[] = [];
  filteredProducts: Product[] = [];
  displayedProducts: Product[] = [];

  // Filter state
  filters: FilterState = {
    categories: [],
    tags: []
  };

  // Sorting
  currentSort: string = 'menu_order';

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 1;
  pages: number[] = [];

  // Price range form
  priceFrom: number = 0;
  priceTo: number = 10000;

  // Refine price range
  refinePriceRange: string = 'all';

  constructor(
    private productService: ProductService, 
    private router: Router, 
    private cartService: CartService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadProductCategories();
    this.loadProductTags();
    this.loadProducts();
    this.applyQueryParamFilters();
  }

  /**
   * Apply filters based on query parameters when navigating from other pages
   */
  applyQueryParamFilters(): void {
    this.route.queryParams.subscribe(params => {
      console.log('Query params received:', params);
      
      // Reset filters when new query params come in
      if (Object.keys(params).length > 0) {
        this.filters = {
          categories: [],
          tags: []
        };
      }
      
      // Check if there are any filter parameters
      if (Object.keys(params).length === 0) {
        return; // No query params, skip filtering
      }

      // Apply filters based on filterType param
      if (params['filterType'] && params['filterValue']) {
        const filterType = params['filterType'];
        const filterValue = params['filterValue'];

        switch(filterType) {
          case 'age':
            this.filters.age = filterValue;
            break;
          
          case 'gender':
            this.filters.gender = filterValue;
            break;
          
          case 'category':
            if (!this.filters.categories.includes(filterValue)) {
              this.filters.categories.push(filterValue);
            }
            break;
          
          case 'collection':
            this.filters.curatedCollection = filterValue;
            break;
          
          case 'tag':
            if (!this.filters.tags.includes(filterValue)) {
              this.filters.tags.push(filterValue);
            }
            break;
          
          case 'priceRange':
            // Expected format: "min-max" e.g., "100-500"
            const [min, max] = filterValue.split('-').map(Number);
            if (!isNaN(min) && !isNaN(max)) {
              this.filters.minPrice = min;
              this.filters.maxPrice = max;
            }
            break;
        }

        // Reapply filters after setting from query params
        this.applyFiltersAndSort();
      }

      // Support multiple filter types at once
      if (params['age']) {
        this.filters.age = params['age'];
      }
      if (params['gender']) {
        this.filters.gender = params['gender'];
      }
      if (params['category']) {
        const categories = Array.isArray(params['category']) ? params['category'] : [params['category']];
        this.filters.categories = categories;
        console.log('Category filter applied:', this.filters.categories);
      }
      if (params['collection']) {
        this.filters.curatedCollection = params['collection'];
      }
      if (params['tag']) {
        const tags = Array.isArray(params['tag']) ? params['tag'] : [params['tag']];
        this.filters.tags = tags;
      }
      if (params['minPrice'] && params['maxPrice']) {
        this.filters.minPrice = Number(params['minPrice']);
        this.filters.maxPrice = Number(params['maxPrice']);
      }

      // Apply filters if any individual param was set
      if (params['age'] || params['gender'] || params['category'] || 
          params['collection'] || params['tag'] || 
          (params['minPrice'] && params['maxPrice']) || params['search']) {
        console.log('Applying filters with:', this.filters);
        this.applyFiltersAndSort();
      }
      
      // Handle search query parameter
      if (params['search']) {
        this.filters.searchQuery = params['search'];
        console.log('Search query applied:', this.filters.searchQuery);
      }
    });
  }

  loadProductCategories(): void {
    this.productService.GetProductCategories().subscribe({
      next: (categories) => {
        this.productCategories = categories;
      },
      error: (error) => {
        console.error('Error loading product categories:', error);
      }
    });
  }

  loadProductTags(): void {
    this.productService.GetAllTags().subscribe({
      next: (tags) => {
        this.productTags = tags;
      },
      error: (error) => {
        console.error('Error loading product tags:', error);
      }
    });
  }

  loadProducts(): void {
    this.productService.GetProducts().subscribe({
      next: (products) => {
        this.allProducts = products;
        this.applyFiltersAndSort();
      },
      error: (error) => {
        console.error('Error loading products:', error);
      }
    });
  }

  // Filter methods
  filterByAge(age: string, event: Event): void {
    event.preventDefault();
    this.filters.age = this.filters.age === age ? undefined : age;
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }


  filterByCategory(category: string, event: Event): void {
    event.preventDefault();
    const index = this.filters.categories.indexOf(category);
    if (index > -1) {
      this.filters.categories.splice(index, 1);
    } else {
      this.filters.categories.push(category);
    }
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  filterByPriceRange(minPrice: number, maxPrice: number, event: Event): void {
    event.preventDefault();
    this.filters.minPrice = minPrice;
    this.filters.maxPrice = maxPrice;
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  filterByPriceForm(event: Event): void {
    event.preventDefault();
    this.filters.minPrice = this.priceFrom;
    this.filters.maxPrice = this.priceTo;
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  filterByCuratedCollection(collection: string, event: Event): void {
    event.preventDefault();
    this.filters.curatedCollection = this.filters.curatedCollection === collection ? undefined : collection;
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  filterByTag(tag: string, event: Event): void {
    event.preventDefault();
    const index = this.filters.tags.indexOf(tag);
    if (index > -1) {
      this.filters.tags.splice(index, 1);
    } else {
      this.filters.tags.push(tag);
    }
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  isFilterActive(type: string, value: string): boolean {
    switch(type) {
      case 'age': return this.filters.age === value;
      case 'gender': return this.filters.gender === value;
      case 'category': return this.filters.categories.includes(value);
      case 'collection': return this.filters.curatedCollection === value;
      case 'tag': return this.filters.tags.includes(value);
      default: return false;
    }
  }

  // Sorting
  onSortChange(): void {
    console.log('onSortChange called, currentSort:', this.currentSort);
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  // Refine price range methods
  onRefineChange(event: Event): void {
    event.preventDefault();
    this.applyRefinePriceFilter();
  }

  onRefineSubmit(event: Event): void {
    event.preventDefault();
    this.applyRefinePriceFilter();
  }

  applyRefinePriceFilter(): void {
    if (this.refinePriceRange === 'all') {
      this.filters.minPrice = undefined;
      this.filters.maxPrice = undefined;
    } else {
      const [min, max] = this.refinePriceRange.split('-').map(Number);
      this.filters.minPrice = min;
      this.filters.maxPrice = max;
    }
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  // Apply filters and sorting
  applyFiltersAndSort(): void {
    console.log('applyFiltersAndSort called, currentSort:', this.currentSort);
    let products = [...this.allProducts];
    console.log('Total products before filtering:', products.length);

    // Apply filters
    // Note: Age and Gender filtering would require these fields in Product model
    // For now, we'll skip them as they're not in the Product interface

    // Filter by category
    if (this.filters.categories.length > 0) {
      products = products.filter(p => 
        this.filters.categories.some(cat => p.category.toLowerCase().includes(cat.toLowerCase()))
      );
    }

    // Filter by price range
    if (this.filters.minPrice !== undefined && this.filters.maxPrice !== undefined) {
      products = products.filter(p => 
        p.price >= this.filters.minPrice! && p.price <= this.filters.maxPrice!
      );
    }

    // Filter by curated collection
    if (this.filters.curatedCollection) {
      switch(this.filters.curatedCollection) {
        case 'topRated':
          products = products.filter(p => p.topRated === true);
          break;
        case 'bestSellers':
          products = products.filter(p => p.bestSeller === true);
          break;
        case 'newArrivals':
          products = products.filter(p => p.newArrival === true);
          break;
        case 'onSale':
          products = products.filter(p => p.discountPercentage > 0);
          break;
        case 'featured':
          products = products.filter(p => p.rating >= 4.5);
          break;
        case 'dealsOfTheDay':
          products = products.filter(p => p.dealsOfTheDay === true);
          break;
      }
    }


    // Filter by search query
    if (this.filters.searchQuery && this.filters.searchQuery.trim()) {
      const query = this.filters.searchQuery.toLowerCase().trim();
      products = products.filter(p => 
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.tags.some(tag => tag.toLowerCase().includes(query))
      );
      console.log('Search filter applied, products found:', products.length);
    }

    // Filter by tags
    if (this.filters.tags.length > 0) {
      products = products.filter(p => 
        this.filters.tags.some(tag => p.tags.some(t => t.toLowerCase() === tag.toLowerCase()))
      );
    }
console.log('Applying sort:', this.currentSort);
    switch(this.currentSort) {
      case 'price':
        console.log('Sorting by price: low to high');
        products.sort((a, b) => Number(a.price) - Number(b.price));
        console.log('First 3 prices after sort:', products.slice(0, 3).map(p => p.price));
        break;
      case 'price-desc':
        console.log('Sorting by price: high to low');
        products.sort((a, b) => Number(b.price) - Number(a.price));
        console.log('First 3 prices after sort:', products.slice(0, 3).map(p => p.price));
        break;
      case 'popularity':
        products.sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0));
        break;
      case 'rating':
        products.sort((a, b) => Number(b.rating) - Number(a.rating));
        break;
      case 'date':
        products.sort((a, b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0));
        break;
      case 'onSale':
        products.sort((a, b) => Number(b.discountPercentage) - Number(a.discountPercentage));
        break;
      case 'featured':
        products.sort((a, b) => Number(b.rating) - Number(a.rating));
        break;
      case 'deals':
        products.sort((a, b) => (b.dealsOfTheDay ? 1 : 0) - (a.dealsOfTheDay ? 1 : 0));
        break;
      default:
        console.log('Using default sorting (no sort)');
        // Default sorting - keep original order
        break;
    }

    this.filteredProducts = products;
    console.log('Filtered products count:', this.filteredProducts.length)

    this.filteredProducts = products;
    this.updatePagination();
  }

  // Pagination
  updatePagination(): void {
    console.log('updatePagination called, filteredProducts length:', this.filteredProducts.length);
    console.log('itemsPerPage:', this.itemsPerPage);
    this.totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
    console.log('totalPages:', this.totalPages);
    
    // Generate page numbers
    this.pages = [];
    if (this.totalPages <= 7) {
      // Show all pages if 7 or less
      for (let i = 1; i <= this.totalPages; i++) {
        this.pages.push(i);
      }
    } else {
      // Show first, last, current and surrounding pages
      if (this.currentPage <= 3) {
        this.pages = [1, 2, 3, 4, -1, this.totalPages];
      } else if (this.currentPage >= this.totalPages - 2) {
        this.pages = [1, -1, this.totalPages - 3, this.totalPages - 2, this.totalPages - 1, this.totalPages];
      } else {
        this.pages = [1, -1, this.currentPage - 1, this.currentPage, this.currentPage + 1, -1, this.totalPages];
      }
    }

    this.updateDisplayedProducts();
  }

  updateDisplayedProducts(): void {
    console.log('updateDisplayedProducts called');
    console.log('currentPage:', this.currentPage, 'itemsPerPage:', this.itemsPerPage);
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    console.log('start:', start, 'end:', end);
    console.log('filteredProducts length:', this.filteredProducts.length);
    this.displayedProducts = this.filteredProducts.slice(start, end);
    console.log('displayedProducts count:', this.displayedProducts.length);
    if (this.displayedProducts.length > 0) {
      console.log('First 3 products:', this.displayedProducts.slice(0, 3).map(p => ({ title: p.title, price: p.price })));
    }
  }

  goToPage(page: number, event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updateDisplayedProducts();
      // Scroll to top of products
      document.getElementById('main-content')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  nextPage(event: Event): void {
    event.preventDefault();
    if (this.currentPage < this.totalPages) {
      this.goToPage(this.currentPage + 1);
    }
  }

  previousPage(event: Event): void {
    event.preventDefault();
    if (this.currentPage > 1) {
      this.goToPage(this.currentPage - 1);
    }
  }

  viewProductDetails(product: Product): void {
    this.router.navigate(['/product-details'], { state: { product } });
  }

  addToCart(product: Product, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.cartService.addToCart(product, 1);
    this.router.navigate(['/shoppingcart']);
  }
}
