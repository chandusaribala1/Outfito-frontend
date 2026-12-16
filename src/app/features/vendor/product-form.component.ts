import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  VendorProduct,
  VendorProductData,
  VendorService,
} from '../../core/services/vendor.service';
import { ActionButtonComponent } from '../../shared/action-button.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ActionButtonComponent],
  template: `<section>
    <header class="vendor-heading">
      <div>
        <span class="eyebrow">Your catalogue</span>
        <h1>{{ editingId ? 'Edit product' : 'Add product' }}</h1>
      </div>
    </header>
    @if (error) {
      <p class="error-message">{{ error }}</p>
    }
    @if (loading) {
      <p>Loading product…</p>
    } @else {
      <form class="vendor-panel vendor-form" #productForm="ngForm" (ngSubmit)="save()">
        @if (!editingId) {
          <label>Product id<input name="id" [(ngModel)]="form.id" required /></label>
        }
        <label>Name<input name="name" [(ngModel)]="form.name" required /></label>
        <label>Brand<input name="brand" [(ngModel)]="form.brand" required /></label>
        <label
          >Category<select name="category" [(ngModel)]="form.category">
            <option value="Men">Men</option>
            <option value="Women">Women</option>
            <option value="Kids">Kids</option>
          </select></label
        >
        <label
          >Subcategory<input name="subcategory" [(ngModel)]="form.subcategory" required
        /></label>
        <label
          >Price<input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            [(ngModel)]="form.price"
            required
        /></label>
        <label
          >Sale price<input
            name="salePrice"
            type="number"
            min="0.01"
            step="0.01"
            [(ngModel)]="form.salePrice"
            required
        /></label>
        <label
          >Sizes (comma separated)<input
            name="sizes"
            [(ngModel)]="sizesText"
            placeholder="S, M, L"
            required
        /></label>
        <label
          >Stock quantity<input
            name="stockQuantity"
            type="number"
            min="0"
            [(ngModel)]="form.stockQuantity"
            required
        /></label>
        <label
          >Estimated delivery days<input
            name="deliveryDays"
            type="number"
            min="1"
            max="60"
            [(ngModel)]="form.deliveryDays"
            required
        /></label>
        <label class="vendor-upload"
          >Upload product image<input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            (change)="selectImage($event)"
            [disabled]="saving"
          />
          <small>JPEG, PNG, WEBP or GIF, maximum 5 MB</small>
          @if (preview || form.image) {
            <img
              [src]="preview || form.image"
              alt="Product preview"
              style="width:100%;max-height:160px;object-fit:contain"
            />
          }
        </label>
        <label class="vendor-description"
          >Description<textarea
            name="description"
            rows="4"
            [(ngModel)]="form.description"
            required
          ></textarea>
        </label>
        <div class="vendor-actions">
          <app-action-button
            [label]="editingId ? 'Save Changes' : 'Add Product'"
            type="submit"
            variant="primary-button"
            [disabled]="productForm.invalid || saving || (!editingId && !selectedImage)"
          />
          <app-action-button label="Cancel" (clicked)="cancel()" />
        </div>
      </form>
    }
  </section>`,
})
export class VendorProductFormComponent implements OnInit, OnDestroy {
  private readonly api = inject(VendorService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  editingId: string | null = null;
  sizesText = '';
  selectedImage?: File;
  preview = '';

  selectImage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (this.preview) URL.revokeObjectURL(this.preview);
    this.preview = '';
    this.selectedImage = undefined;
    if (!file) return;
    if (
      !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) ||
      file.size > 5 * 1024 * 1024 ||
      file.size === 0
    ) {
      this.error = 'Choose a valid image up to 5 MB.';
      input.value = '';
      return;
    }
    this.error = '';
    this.selectedImage = file;
    this.preview = URL.createObjectURL(file);
  }

  ngOnDestroy(): void {
    if (this.preview) URL.revokeObjectURL(this.preview);
  }
  error = '';
  loading = false;
  saving = false;
  form: VendorProduct = this.emptyProduct();

  ngOnInit(): void {
    this.editingId = this.route.snapshot.paramMap.get('id');
    if (!this.editingId) return;
    this.loading = true;
    this.api.products().subscribe({
      next: (items) => {
        const product = items.find((item) => item.id === this.editingId);
        if (product) {
          this.form = { ...product };
          this.sizesText = product.sizes.join(', ');
        } else this.error = 'Product not found.';
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Could not load this product.';
      },
    });
  }

  private emptyProduct(): VendorProduct {
    return {
      id: `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name: '',
      brand: '',
      category: 'Men',
      subcategory: '',
      description: '',
      price: 0,
      salePrice: 0,
      sizes: [],
      image: '',
      stockQuantity: 0,
      deliveryDays: 5,
    };
  }

  save(): void {
    if (this.saving) return;
    if (!this.editingId && !this.selectedImage) {
      this.error = 'Choose a product image.';
      return;
    }
    if (this.form.salePrice > this.form.price) {
      this.error = 'Sale price must not exceed the price.';
      return;
    }
    const data: VendorProductData = {
      ...this.form,
      sizes: this.sizesText
        .split(',')
        .map((size) => size.trim())
        .filter(Boolean),
    };
    this.error = '';
    this.saving = true;
    const request = this.editingId
      ? this.api.updateProduct(this.editingId, data, this.selectedImage)
      : this.api.createProduct(data, this.selectedImage!);
    request.subscribe({
      next: () =>
        this.router.navigate(['/vendor/products'], {
          queryParams: { message: this.editingId ? 'Product updated.' : 'Product added.' },
        }),
      error: (error) => {
        this.saving = false;
        this.error = error.error?.message || 'Could not save this product.';
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/vendor/products']);
  }
}
