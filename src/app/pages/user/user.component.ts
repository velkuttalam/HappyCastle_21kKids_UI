import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { Product } from '../../model/Product';

interface Order {
  id: number;
  order_number: string;
  order_date: string;
  total_amount: number;
  status: string;
  payment_method: string;
  items?: OrderItem[];
}

interface OrderItem {
  product_name: string;
  quantity: number;
  price: number;
}

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrl: './user.component.css'
})
export class UserComponent implements OnInit {
  userForm!: FormGroup;
  isEditMode: boolean = false;
  isLoggedIn: boolean = false;
  userId: number | null = null;
  
  // Wishlist and Orders
  wishlistItems: Product[] = [];
  orders: Order[] = [];
  
  // Active tab
  activeTab: 'profile' | 'wishlist' | 'orders' = 'profile';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.checkLoginStatus();
    this.loadUserData();
  }

  initializeForm(): void {
    this.userForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: [''],
      phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      zip_code: ['', [Validators.required, Validators.pattern(/^\d{5,6}$/)]],
      country: ['', [Validators.required]]
    });

    // Form is enabled by default for new users
    // Will be disabled later if user is logged in and not in edit mode
  }

  checkLoginStatus(): void {
    // Check if user is logged in using UserService
    this.isLoggedIn = this.userService.isLoggedIn();
    const currentUser = this.userService.currentUserValue;
    if (currentUser) {
      this.userId = currentUser.id;
    }
    
    // Subscribe to user changes
    this.userService.currentUser.subscribe(user => {
      this.isLoggedIn = !!user;
      this.userId = user ? user.id : null;
    });
  }

  loadUserData(): void {
    if (this.isLoggedIn && this.userId) {
      // Load user profile data from backend
      this.userService.getUserById(this.userId).subscribe({
        next: (response) => {
          const userData = response.user;
          this.userForm.patchValue({
            name: userData.name,
            email: userData.email,
            phone: userData.phone || '',
            address: userData.address || '',
            city: userData.city || '',
            state: userData.state || '',
            zip_code: userData.zip_code || '',
            country: userData.country || ''
          });
          
          // Disable form for logged-in users (they need to click Edit to make changes)
          this.userForm.disable();
        },
        error: (error) => {
          console.error('Error loading user data:', error);
          // If error, user might need to log in again
          if (error.status === 401) {
            this.router.navigate(['/login']);
          }
        }
      });

      // Load wishlist
      this.loadWishlist();
      
      // Load orders
      this.loadOrders();
    } else {
      // New user - form stays enabled for account creation
      this.isEditMode = true;
      this.userForm.enable();
    }
  }

  loadWishlist(): void {
    // Load wishlist from localStorage or API
    const savedWishlist = localStorage.getItem(`wishlist_${this.userId}`);
    if (savedWishlist) {
      this.wishlistItems = JSON.parse(savedWishlist);
    }
  }

  loadOrders(): void {
    // Load orders from localStorage or API
    const savedOrders = localStorage.getItem(`orders_${this.userId}`);
    if (savedOrders) {
      this.orders = JSON.parse(savedOrders);
    }
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode) {
      this.userForm.enable();
    } else {
      this.userForm.disable();
      // Reload original data if edit is cancelled
      this.loadUserData();
    }
  }

  saveProfile(): void {
    if (this.userForm.valid) {
      const userData = this.userForm.value;
      
      if (this.isLoggedIn && this.userId) {
        // Update existing user - call backend API
        const updateData = {
          name: userData.name,
          email: userData.email,
          phone: userData.phone,
          address: userData.address,
          city: userData.city,
          state: userData.state,
          zip_code: userData.zip_code,
          country: userData.country
        };
        
        this.userService.updateUser(this.userId, updateData).subscribe({
          next: (response) => {
            console.log('Profile updated successfully:', response);
            
            this.isEditMode = false;
            this.userForm.disable();
            
            alert('Profile updated successfully!');
            
            // Reload user data to reflect changes
            this.loadUserData();
          },
          error: (error) => {
            console.error('Update error:', error);
            alert(error.error?.message || 'Error updating profile. Please try again.');
          }
        });
      } else {
        // Register new user - check password confirmation
        if (userData.password !== userData.confirmPassword) {
          alert('Passwords do not match!');
          return;
        }
        
        // Call backend API to register user
        const registrationData = {
          name: userData.name,
          email: userData.email,
          password: userData.password,
          phone: userData.phone,
          address: userData.address,
          city: userData.city,
          state: userData.state,
          zip_code: userData.zip_code,
          country: userData.country
        };
        
        this.userService.registerUser(registrationData).subscribe({
          next: (response) => {
            console.log('Registration successful:', response);
            
            // Session is automatically created on backend
            this.isLoggedIn = true;
            this.userId = response.user.id;
            this.isEditMode = false;
            this.userForm.disable();
            
            // Remove password fields from form after registration
            this.userForm.removeControl('password');
            this.userForm.removeControl('confirmPassword');
            
            alert('Account created successfully! You are now logged in.');
            
            // Redirect to home or profile page
            this.router.navigate(['/']);
          },
          error: (error) => {
            console.error('Registration error:', error);
            alert(error.error?.message || 'Error creating account. Please try again.');
          }
        });
      }
    } else {
      this.markFormGroupTouched(this.userForm);
      alert('Please fill all required fields correctly.');
    }
  }

  createAccount(): void {
    if (!this.isLoggedIn) {
      this.isEditMode = true;
      this.userForm.enable();
    }
  }

  removeFromWishlist(productId: number): void {
    this.wishlistItems = this.wishlistItems.filter(item => item.id !== productId);
    localStorage.setItem(`wishlist_${this.userId}`, JSON.stringify(this.wishlistItems));
    alert('Item removed from wishlist');
  }

  addToCart(product: Product): void {
    // Integration with cart service would go here
    console.log('Adding to cart:', product);
    alert(`${product.title} added to cart!`);
  }

  viewOrderDetails(order: Order): void {
    console.log('View order details:', order);
    // Navigate to order details page or show modal
  }

  setActiveTab(tab: 'profile' | 'wishlist' | 'orders'): void {
    this.activeTab = tab;
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'pending': 'status-pending',
      'processing': 'status-processing',
      'shipped': 'status-shipped',
      'delivered': 'status-delivered',
      'cancelled': 'status-cancelled'
    };
    return statusMap[status.toLowerCase()] || 'status-default';
  }

  logout(): void {
    this.userService.logoutUser().subscribe({
      next: () => {
        console.log('Logged out successfully');
        this.isLoggedIn = false;
        this.userId = null;
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        // Clear local session anyway
        this.isLoggedIn = false;
        this.userId = null;
        this.router.navigate(['/login']);
      }
    });
  }
}
