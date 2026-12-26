import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { UserService } from '../../services/user.service';

interface CartItem {
  product: any;
  quantity: number;
}

interface ShippingOption {
  id: string;
  name: string;
  price: number;
}

interface PaymentMethod {
  id: string;
  name: string;
  icons?: string[];
  description: string;
}

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {
  checkoutForm!: FormGroup;
  isProcessingPayment: boolean = false;
  isCheckingPaymentStatus: boolean = false;
  paymentStatusMessage: string = '';
  paymentStatusType: 'success' | 'error' | 'info' | '' = '';
  
  // Order Summary Data
  cartItems: CartItem[] = [];
  subtotal: number = 0;
  shipping: number = 0;
  tax: number = 0;
  taxRate: number = 10;
  total: number = 0;

  // User Data
  loggedInUser: any = null;

  // Shipping Options
  shippingOptions: ShippingOption[] = [
    { id: 'standard', name: 'Standard Shipping (5-7 business days)', price: 50 },
    { id: 'express', name: 'Express Shipping (2-3 business days)', price: 150 },
    { id: 'overnight', name: 'Overnight Shipping (Next day)', price: 300 }
  ];

  // Payment Methods
  paymentMethods: PaymentMethod[] = [
    {
      id: 'phonepay',
      name: 'PhonePe Payment Gateway (UPI, Cards & NetBanking)',
      icons: ['fa fa-credit-card', 'fa fa-university'],
      description: 'You\'ll be redirected to PhonePe Payment Gateway to complete your purchase.'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private userService: UserService,
    private http: HttpClient
  ) {
    // Get cart data from navigation state or localStorage
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.cartItems = navigation.extras.state['cartItems'] || [];
      this.subtotal = navigation.extras.state['subtotal'] || 0;
      this.shipping = navigation.extras.state['shipping'] || 0;
      this.tax = navigation.extras.state['tax'] || 0;
      this.total = navigation.extras.state['total'] || 0;
    } else {
      // Try to get from localStorage as fallback
      const savedCart = localStorage.getItem('checkoutCart');
      if (savedCart) {
        const cartData = JSON.parse(savedCart);
        this.cartItems = cartData.cartItems || [];
        this.subtotal = cartData.subtotal || 0;
      }
    }

    // Calculate initial totals
    this.calculateTotals();
    
    // Save cart to localStorage for page refresh
    if (this.cartItems.length > 0) {
      localStorage.setItem('checkoutCart', JSON.stringify({
        cartItems: this.cartItems,
        subtotal: this.subtotal,
        shipping: this.shipping,
        tax: this.tax,
        total: this.total
      }));
    }
  }

  ngOnInit() {
    // Get logged-in user details
    this.loggedInUser = this.userService.currentUserValue;
    
    this.initializeForm();
    
    // Pre-fill email if user is logged in
    if (this.loggedInUser && this.loggedInUser.email) {
      this.checkoutForm.get('contact.email')?.setValue(this.loggedInUser.email);
    }
    
    // Subscribe to shipping method changes to update shipping cost
    this.checkoutForm.get('shipping.method')?.valueChanges.subscribe(methodId => {
      this.updateShippingCost(methodId);
    });

    this.checkPaymentStatusOnReturn();
  }

  private getReturnMerchantOrderId(): string | null {
    const merchantOrderIdFromQuery =
      this.route.snapshot.queryParamMap.get('merchantOrderId') ||
      this.route.snapshot.queryParamMap.get('orderId') ||
      this.route.snapshot.queryParamMap.get('merchant_order_id');

    if (merchantOrderIdFromQuery) {
      return merchantOrderIdFromQuery;
    }

    const storedMerchantOrderId = localStorage.getItem('latestMerchantOrderId');
    return storedMerchantOrderId && storedMerchantOrderId.trim() ? storedMerchantOrderId.trim() : null;
  }

  private checkPaymentStatusOnReturn() {
    const merchantOrderId = this.getReturnMerchantOrderId();
    if (!merchantOrderId || !this.loggedInUser) {
      return;
    }

    this.isCheckingPaymentStatus = true;
    this.paymentStatusType = 'info';
    this.paymentStatusMessage = 'Checking your payment status...';

    this.http
      .get<any>(`http://localhost:3000/api/payments/phonepe/order-status/${encodeURIComponent(merchantOrderId)}?details=true`, { withCredentials: true })
      .subscribe({
        next: (response) => {
          const state = String(response?.data?.state || response?.state || '').toUpperCase();

          if (state === 'COMPLETED') {
            this.paymentStatusType = 'success';
            this.paymentStatusMessage = 'Payment completed successfully. Your order is confirmed.';
            localStorage.removeItem('checkoutCart');
            localStorage.removeItem('shoppingCart');
            localStorage.removeItem('latestMerchantOrderId');
          } else if (state === 'FAILED') {
            this.paymentStatusType = 'error';
            this.paymentStatusMessage = 'Payment failed. Please try again with the Pay now button.';
            localStorage.removeItem('latestMerchantOrderId');
          } else if (state === 'PENDING') {
            this.paymentStatusType = 'info';
            this.paymentStatusMessage = 'Payment is still pending. Please wait a moment and refresh to re-check.';
          } else {
            this.paymentStatusType = 'info';
            this.paymentStatusMessage = 'Payment status received. Please contact support if this persists.';
          }
        },
        error: (error) => {
          console.error('Failed to fetch PhonePe order status:', error);
          this.paymentStatusType = 'error';
          this.paymentStatusMessage = error?.error?.message || 'Unable to check payment status right now.';
        },
        complete: () => {
          this.isCheckingPaymentStatus = false;
        }
      });
  }

  initializeForm() {
    this.checkoutForm = this.fb.group({
      contact: this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        subscribe: [false]
      }),
      delivery: this.fb.group({
        country: ['India', Validators.required],
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        kidName: [''],
        company: [''],
        address: ['', Validators.required],
        apartment: [''],
        city: ['', Validators.required],
        state: ['', Validators.required],
        pinCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
        phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
        saveInfo: [false]
      }),
      shipping: this.fb.group({
        method: ['standard', Validators.required]
      }),
      payment: this.fb.group({
        method: ['phonepay', Validators.required],
        billing: this.fb.group({
          type: ['same'],
          country: ['India'],
          firstName: [''],
          lastName: [''],
          address: [''],
          apartment: [''],
          city: [''],
          state: [''],
          pinCode: [''],
          phone: ['']
        })
      })
    });

    // Watch for billing address type changes to update validators
    this.checkoutForm.get('payment.billing.type')?.valueChanges.subscribe(type => {
      this.updateBillingValidators(type);
    });
  }

  updateBillingValidators(type: string) {
    const billingGroup = this.checkoutForm.get('payment.billing') as FormGroup;
    if (type === 'different') {
      billingGroup?.get('firstName')?.setValidators([Validators.required]);
      billingGroup?.get('lastName')?.setValidators([Validators.required]);
      billingGroup?.get('address')?.setValidators([Validators.required]);
      billingGroup?.get('city')?.setValidators([Validators.required]);
      billingGroup?.get('state')?.setValidators([Validators.required]);
      billingGroup?.get('pinCode')?.setValidators([Validators.required, Validators.pattern(/^\d{6}$/)]);
      billingGroup?.get('phone')?.setValidators([Validators.required, Validators.pattern(/^\d{10}$/)]);
    } else {
      billingGroup?.get('firstName')?.clearValidators();
      billingGroup?.get('lastName')?.clearValidators();
      billingGroup?.get('address')?.clearValidators();
      billingGroup?.get('city')?.clearValidators();
      billingGroup?.get('state')?.clearValidators();
      billingGroup?.get('pinCode')?.clearValidators();
      billingGroup?.get('phone')?.clearValidators();
    }
    // Update validity
    Object.keys(billingGroup?.controls || {}).forEach(key => {
      billingGroup?.get(key)?.updateValueAndValidity();
    });
  }

  isFieldInvalid(fieldPath: string): boolean {
    const field = this.checkoutForm.get(fieldPath);
    return !!(field && field.invalid && field.touched);
  }

  isDeliveryValid(): boolean {
    const deliveryGroup = this.checkoutForm.get('delivery');
    return !!(deliveryGroup && deliveryGroup.valid);
  }

  updateShippingCost(methodId: string) {
    const selectedOption = this.shippingOptions.find(opt => opt.id === methodId);
    if (selectedOption) {
      this.shipping = selectedOption.price;
      this.calculateTotals();
    }
  }

  calculateTotals() {
    // Calculate subtotal if not already set
    if (this.subtotal === 0 && this.cartItems.length > 0) {
      this.subtotal = this.cartItems.reduce((sum, item) => {
        return sum + (item.product.price * item.quantity);
      }, 0);
    }

    // Calculate tax
    this.tax = (this.subtotal * this.taxRate) / 100;

    // Calculate total
    this.total = this.subtotal + this.shipping + this.tax;
  }

  getItemTotal(item: CartItem): number {
    return item.product.price * item.quantity;
  }

  submitOrder() {
    if (this.isProcessingPayment) {
      return;
    }

    // Mark all fields as touched to show validation errors
    Object.keys(this.checkoutForm.controls).forEach(key => {
      const control = this.checkoutForm.get(key);
      if (control) {
        control.markAllAsTouched();
      }
    });

    // Debug: Log invalid fields
    if (!this.checkoutForm.valid) {
      console.log('Form is invalid. Invalid fields:');
      this.logInvalidControls(this.checkoutForm);
    }

    if (this.checkoutForm.valid) {
      // Check if user is logged in
      if (!this.loggedInUser) {
        alert('Please login to place an order.');
        this.router.navigate(['/login'], {
          queryParams: { returnUrl: '/checkout' }
        });
        return;
      }

      // Prepare order data
      const orderData = {
        user_id: this.loggedInUser.id,
        user: {
          id: this.loggedInUser.id,
          name: this.loggedInUser.name,
          email: this.loggedInUser.email
        },
        contact: this.checkoutForm.value.contact,
        delivery: this.checkoutForm.value.delivery,
        shipping: {
          method: this.checkoutForm.value.shipping.method,
          cost: this.shipping
        },
        payment: {
          method: this.checkoutForm.value.payment.method,
          billing: this.checkoutForm.value.payment.billing
        },
        items: this.cartItems,
        summary: {
          subtotal: this.subtotal,
          shipping: this.shipping,
          tax: this.tax,
          taxRate: this.taxRate,
          total: this.total
        },
        orderDate: new Date().toISOString(),
        redirectUrl: `${window.location.origin}/checkout`
      };

      this.isProcessingPayment = true;
      this.http.post<any>('http://localhost:3000/api/payments/phonepe/pay-now', orderData, { withCredentials: true }).subscribe({
        next: (response) => {
          const redirectUrl =
            response?.data?.phonepe?.redirectUrl ||
            response?.data?.phonepe?.redirect_url ||
            response?.data?.phonepe?.paymentUrl ||
            response?.redirectUrl;

          if (!redirectUrl) {
            this.isProcessingPayment = false;
            alert('Unable to start payment: PhonePe redirect URL was not received.');
            return;
          }

          localStorage.setItem('latestMerchantOrderId', response?.data?.order?.merchantOrderId || '');
          window.location.href = redirectUrl;
        },
        error: (error) => {
          this.isProcessingPayment = false;
          console.error('PhonePe payment initiation failed:', error);
          const message = error?.error?.error || error?.error?.message || 'Failed to initiate payment. Please try again.';
          alert(message);
        }
      });
    } else {
      // Scroll to first invalid field
      this.scrollToFirstInvalidField();
      alert('Please fill in all required fields correctly.');
    }
  }

  scrollToFirstInvalidField() {
    const firstInvalidControl = document.querySelector('.form-input.error');
    if (firstInvalidControl) {
      firstInvalidControl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // Helper method to log invalid controls for debugging
  logInvalidControls(formGroup: FormGroup, parentKey: string = '') {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      const fullKey = parentKey ? `${parentKey}.${key}` : key;
      
      if (control instanceof FormGroup) {
        this.logInvalidControls(control, fullKey);
      } else if (control && control.invalid) {
        console.log(`  - ${fullKey}:`, control.errors);
      }
    });
  }
}
