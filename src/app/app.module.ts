import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withFetch, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './pages/home/home.component';
import { ProductComponent } from './pages/product/product.component';
import { ProductDetailsComponent } from './pages/product-details/product-details.component';
import { ContactUsComponent } from './pages/contact-us/contact-us.component';
import { AboutUsComponent } from './pages/about-us/about-us.component';
import { HeaderComponent } from './pages/shared/header/header.component';
import { FooterComponent } from './pages/shared/footer/footer.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { ShoppingcartComponent } from './pages/shoppingcart/shoppingcart.component';
import { LoginComponent } from './pages/login/login.component';
import { PrivacypolicyComponent } from './pages/privacypolicy/privacypolicy.component';
import { ShippingpolicyComponent } from './pages/shippingpolicy/shippingpolicy.component';
import { TermsComponent } from './pages/terms/terms.component';
import { ReturnpolicyComponent } from './pages/returnpolicy/returnpolicy.component';
import { UserComponent } from './pages/user/user.component';
import { AuthInterceptor } from './services/auth.interceptor';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    ProductComponent,
    ProductDetailsComponent,
    ContactUsComponent,
    AboutUsComponent,
    HeaderComponent,
    FooterComponent,
    CheckoutComponent,
    ShoppingcartComponent,
    LoginComponent,
    PrivacypolicyComponent,
    ShippingpolicyComponent,
    TermsComponent,
    ReturnpolicyComponent,
    UserComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule
  ],
  providers: [
    provideHttpClient(withFetch(), withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
