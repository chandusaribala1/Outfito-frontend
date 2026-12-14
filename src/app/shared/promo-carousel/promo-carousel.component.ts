import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PromoBanner {
  eyebrow: string;
  title: string;
  emphasis: string;
  description: string;
  action: string;
  image: string;
  link: string[];
  queryParams?: Record<string, string>;
  imagePosition?: string;
}

@Component({
  selector: 'app-promo-carousel',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './promo-carousel.component.html',
  styleUrl: './promo-carousel.component.css',
})
export class PromoCarouselComponent implements OnInit, OnDestroy {
  readonly banners: PromoBanner[] = [
    {
      eyebrow: 'The new season edit',
      title: 'Find your',
      emphasis: 'everyday look.',
      description: 'Easy layers, considered details, and pieces that feel like you.',
      action: 'Explore the collection',
      image: '/images/promo-everyday.jpg',
      link: ['/products'],
      imagePosition: 'center 42%',
    },
    {
      eyebrow: 'The finishing touch',
      title: 'Little details,',
      emphasis: 'big feeling.',
      description: 'Find the accessories that make an outfit your own.',
      action: 'Shop women’s accessories',
      image: '/images/golden-hour-drop-earrings.jpg',
      link: ['/category', 'Women'],
      queryParams: { subcategory: 'Accessories' },
      imagePosition: 'center 46%',
    },
    {
      eyebrow: 'Made for every day',
      title: 'A little more',
      emphasis: 'you.',
      description: 'Fresh finds for small adventures and big personalities.',
      action: 'Shop kids',
      image: '/images/little-explorer-co-ord-set.jpg',
      link: ['/category', 'Kids'],
      imagePosition: 'center 38%',
    },
  ];

  activeIndex = 0;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.startAutoplay();
  }
  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  next(): void {
    this.activeIndex = (this.activeIndex + 1) % this.banners.length;
  }
  previous(): void {
    this.activeIndex = (this.activeIndex - 1 + this.banners.length) % this.banners.length;
  }
  select(index: number): void {
    this.activeIndex = index;
    this.restartAutoplay();
  }

  offset(index: number): number {
    const delta = (index - this.activeIndex + this.banners.length) % this.banners.length;
    return delta === this.banners.length - 1 ? -1 : delta;
  }

  imageError(event: Event): void {
    (event.target as HTMLImageElement).src = '/images/product-fallback.svg';
  }

  private startAutoplay(): void {
    this.timer = setInterval(() => this.next(), 3500);
  }
  private stopAutoplay(): void {
    if (this.timer) clearInterval(this.timer);
  }
  private restartAutoplay(): void {
    this.stopAutoplay();
    this.startAutoplay();
  }
}
