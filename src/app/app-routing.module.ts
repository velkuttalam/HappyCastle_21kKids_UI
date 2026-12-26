import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ProductComponent } from './pages/product/product.component';
import { ProductDetailsComponent } from './pages/product-details/product-details.component';
import { ContactUsComponent } from './pages/contact-us/contact-us.component';
import { AboutUsComponent } from './pages/about-us/about-us.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { ShoppingcartComponent } from './pages/shoppingcart/shoppingcart.component';
import { LoginComponent } from './pages/login/login.component';
import { PrivacypolicyComponent } from './pages/privacypolicy/privacypolicy.component';
import { ShippingpolicyComponent } from './pages/shippingpolicy/shippingpolicy.component';
import { ReturnpolicyComponent } from './pages/returnpolicy/returnpolicy.component';
import { TermsComponent } from './pages/terms/terms.component';
import { UserComponent } from './pages/user/user.component';
import { AuthGuard } from './services/auth.guard';

const routes: Routes = [
  { path: 'home', component: HomeComponent },
  { path: 'product', component: ProductComponent },
  { path: 'product-details', component: ProductDetailsComponent },
  { path: 'contact-us', component: ContactUsComponent },
  { path: 'about-us', component: AboutUsComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [AuthGuard] },
  { path: 'shoppingcart', component: ShoppingcartComponent },
  { path: 'login', component: LoginComponent },
  { path: 'privacypolicy', component: PrivacypolicyComponent },
  { path: 'shippingpolicy', component: ShippingpolicyComponent },
  { path: 'returnpolicy', component: ReturnpolicyComponent },
  { path: 'terms', component: TermsComponent },
  { path: 'user', component: UserComponent, canActivate: [AuthGuard] },
  { path: '', redirectTo: 'home', pathMatch: 'full' }, // redirect to `first-component`
  { path: '**', component: HomeComponent }  // Wildcard route for a 404 page
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
