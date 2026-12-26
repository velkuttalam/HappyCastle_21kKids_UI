import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {Observable, map, tap} from 'rxjs';
import { Categories } from '../model/Categories';
import { Product, ProductResponse } from '../model/Product';
@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private http : HttpClient) { 

  }

  public GetAllCategories() : Observable<Categories[]>
  {
    return this.http.get<Categories[]>("feed/categories.json").pipe(tap(response => response));
  }

  // Get product categories
  public GetProductCategories() : Observable<Categories[]>
  {
    return this.http.get<Categories[]>("feed/product-categories.json").pipe(tap(response => response));
  }

  // Get all products
  public GetAllProducts(): Observable<ProductResponse> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      tap(response => response)
    );
  }

  // Get all products as array
  public GetProducts(): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products)
    );
  }

  // Get single product by ID
  public GetProductById(id: number): Observable<Product | undefined> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.find(product => product.id === id))
    );
  }

  // Get products by category
  public GetProductsByCategory(category: string): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.filter(product => 
        product.category.toLowerCase() === category.toLowerCase()
      ))
    );
  }

  // Get products by tag
  public GetProductsByTag(tag: string): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.filter(product => 
        product.tags.some(t => t.toLowerCase() === tag.toLowerCase())
      ))
    );
  }

  // Get all unique tags from products
  public GetAllTags(): Observable<string[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => {
        const allTags = response.products.flatMap(product => product.tags);
        return [...new Set(allTags)];
      })
    );
  }

  // Get all unique brands from products
  public GetAllBrands(): Observable<string[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => {
        const allBrands = response.products.map(product => product.brand);
        return [...new Set(allBrands)];
      })
    );
  }

  // Get products by brand
  public GetProductsByBrand(brand: string): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.filter(product => 
        product.brand.toLowerCase() === brand.toLowerCase()
      ))
    );
  }

  // Get products with stock availability
  public GetProductsInStock(): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.filter(product => product.stock > 0))
    );
  }

  // Get products by price range
  public GetProductsByPriceRange(minPrice: number, maxPrice: number): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.filter(product => 
        product.price >= minPrice && product.price <= maxPrice
      ))
    );
  }

  // Get products with minimum rating
  public GetProductsByRating(minRating: number): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.filter(product => product.rating >= minRating))
    );
  }

  // Search products by title or description
  public SearchProducts(searchTerm: string): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.filter(product => 
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      ))
    );
  }

  // Get featured/top rated products
  public GetFeaturedProducts(limit: number = 10): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products
        .sort((a, b) => b.rating - a.rating)
        .slice(0, limit)
      )
    );
  }

  // Get products on sale (with discount)
  public GetProductsOnSale(): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products.filter(product => product.discountPercentage > 0))
    );
  }

  public GetNewArrivals(limit: number = 10): Observable<Product[]> {
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products
        .sort((a, b) => new Date(b.meta.createdAt).getTime() - new Date(a.meta.createdAt).getTime())
        .slice(0, limit)
      )
    );
  }

  public GetBestSellers(limit: number = 10): Observable<Product[]> {  
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products
        .sort((a, b) => b.stock - a.stock)
        .slice(0, limit)
      )
    );
  }

  public getTopRatedProducts(limit: number = 10): Observable<Product[]> {  
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products
        .sort((a)=> a.topRated ? -1 : 1)
        .slice(0, limit)
      )
    );
  }

  public getDealsOfTheDay(limit: number = 10): Observable<Product[]> {  
    return this.http.get<ProductResponse>("feed/products.json").pipe(
      map(response => response.products
        .sort((a)=> a.dealsOfTheDay ? -1 : 1)
        .slice(0, limit)
      )
    );
  }
}