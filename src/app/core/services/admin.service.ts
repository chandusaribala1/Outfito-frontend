import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL } from '../config/api.config';

export interface AdminStats {
  totalVendors: number;
  totalProducts: number;
  paymentsReceivedToday: number;
}

export interface DailyReport {
  date: string;
  ordersPlaced: number;
  customersLoggedIn: number;
  vendorsJoined: number;
  returns: number;
  replacements: number;
  paymentsReceived: number;
}

export interface Vendor {
  id: number;
  fullName: string;
  email: string;
  mobile: string;
  sellingProducts: string[];
  status: string;
  createdAt: string;
}

export interface VendorData {
  fullName: string;
  email: string;
  mobile: string;
  password?: string;
  sellingProducts: string[];
  status: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  dashboard() {
    return this.http.get<AdminStats>(`${API_URL}/admin/dashboard`);
  }

  report(date: string) {
    return this.http.get<DailyReport>(`${API_URL}/admin/reports/daily`, { params: { date } });
  }

  vendors() {
    return this.http.get<Vendor[]>(`${API_URL}/admin/vendors`);
  }

  getVendor(id: number) {
    return this.http.get<Vendor>(`${API_URL}/admin/vendors/${id}`);
  }

  createVendor(data: VendorData) {
    return this.http.post<Vendor>(`${API_URL}/admin/vendors`, data);
  }

  updateVendor(id: number, data: VendorData) {
    return this.http.put<Vendor>(`${API_URL}/admin/vendors/${id}`, data);
  }

  setStatus(id: number, status: string) {
    return this.http.patch<Vendor>(`${API_URL}/admin/vendors/${id}/status`, { status });
  }

  deleteVendor(id: number) {
    return this.http.delete<void>(`${API_URL}/admin/vendors/${id}`);
  }
}
